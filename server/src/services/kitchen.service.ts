import prisma from '../db/prisma.js';
import { KitchenOrderTicket, KitchenStats, KitchenOrderStatus } from '../types/kitchen.js';
import { broadcastOrderStatusUpdated } from '../socket/socket.server.js';

export class KitchenService {
  /**
   * Format Prisma Order to KitchenOrderTicket with live elapsed time and delay status
   */
  private static formatTicket(order: any): KitchenOrderTicket {
    const createdAtMs = new Date(order.createdAt).getTime();
    const elapsedMinutes = Math.max(0, Math.floor((Date.now() - createdAtMs) / 60000));
    const estimatedMinutes = order.estimatedMinutes || 20;

    // Normalizing legacy RECEIVED to NEW
    const status: KitchenOrderStatus =
      order.status === 'RECEIVED' ? 'NEW' : (order.status as KitchenOrderStatus);

    const isDelayed =
      status !== 'READY' &&
      status !== 'SERVED' &&
      status !== 'COMPLETED' &&
      status !== 'CANCELLED' &&
      elapsedMinutes >= estimatedMinutes;

    return {
      id: order.id,
      orderNumber: order.orderNumber,
      tableId: order.tableId,
      tableNumber: order.table.tableNumber,
      tableName: order.table.name || `Table ${order.table.tableNumber}`,
      section: order.table.section,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      status,
      specialNotes: order.specialNotes,
      subtotal: order.subtotal,
      tax: order.tax,
      total: order.total,
      estimatedMinutes,
      elapsedMinutes,
      isDelayed,
      createdAt: order.createdAt.toISOString(),
      acceptedAt: order.acceptedAt ? order.acceptedAt.toISOString() : null,
      preparedAt: order.preparedAt ? order.preparedAt.toISOString() : null,
      readyAt: order.readyAt ? order.readyAt.toISOString() : null,
      items: order.items.map((item: any) => ({
        id: item.id,
        menuItemId: item.menuItemId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        specialNotes: item.specialNotes,
        isVeg: item.menuItem ? item.menuItem.isVeg : true,
        prepTimeMinutes: item.menuItem ? item.menuItem.prepTimeMinutes : 15,
        categoryName: item.menuItem?.category?.name || 'Kitchen',
      })),
    };
  }

  /**
   * Fetch active kitchen orders for KDS display
   */
  static async getKitchenOrders(filterStatus?: string): Promise<KitchenOrderTicket[]> {
    let statusFilter: any;

    if (filterStatus && filterStatus !== 'ALL' && filterStatus !== 'ACTIVE') {
      if (filterStatus === 'NEW') {
        statusFilter = { in: ['NEW', 'RECEIVED'] };
      } else {
        statusFilter = filterStatus;
      }
    } else {
      // Default: Active kitchen pipeline
      statusFilter = { in: ['NEW', 'RECEIVED', 'ACCEPTED', 'PREPARING', 'READY'] };
    }

    const orders = await prisma.order.findMany({
      where: {
        status: statusFilter,
      },
      include: {
        table: true,
        items: {
          include: {
            menuItem: {
              include: {
                category: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'asc' }, // FIFO: oldest orders first
    });

    return orders.map(KitchenService.formatTicket);
  }

  /**
   * Update order status with timestamp persistence and real-time Socket.IO notification
   */
  static async updateOrderStatus(
    orderId: string,
    newStatus: KitchenOrderStatus
  ): Promise<KitchenOrderTicket> {
    const existingOrder = await prisma.order.findUnique({
      where: { id: orderId },
      include: { table: true },
    });

    if (!existingOrder) {
      throw new Error(`Order #${orderId} was not found.`);
    }

    const now = new Date();
    const updateData: any = {
      status: newStatus,
      updatedAt: now,
    };

    if (newStatus === 'ACCEPTED') {
      updateData.acceptedAt = now;
    } else if (newStatus === 'PREPARING') {
      if (!existingOrder.acceptedAt) updateData.acceptedAt = now;
      updateData.preparedAt = now;
    } else if (newStatus === 'READY') {
      updateData.readyAt = now;
    }

    // Persist in SQLite
    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: updateData,
      include: {
        table: true,
        items: {
          include: {
            menuItem: {
              include: {
                category: true,
              },
            },
          },
        },
      },
    });

    const ticket = KitchenService.formatTicket(updatedOrder);

    // Broadcast real-time status update to all connected clients (Waiters, Admin, KDS)
    broadcastOrderStatusUpdated({
      orderId: ticket.id,
      orderNumber: ticket.orderNumber,
      previousStatus: existingOrder.status,
      status: newStatus,
      tableId: ticket.tableId,
      tableNumber: ticket.tableNumber,
      tableName: ticket.tableName,
      section: ticket.section,
      updatedAt: now.toISOString(),
    });

    return ticket;
  }

  /**
   * Telemetry stats for KDS Station Ribbon
   */
  static async getKitchenStats(): Promise<KitchenStats> {
    const activeOrders = await prisma.order.findMany({
      where: {
        status: { in: ['NEW', 'RECEIVED', 'ACCEPTED', 'PREPARING', 'READY'] },
      },
      select: {
        id: true,
        status: true,
        createdAt: true,
        estimatedMinutes: true,
      },
    });

    const nowMs = Date.now();
    let newCount = 0;
    let acceptedCount = 0;
    let preparingCount = 0;
    let readyCount = 0;
    let delayedCount = 0;

    for (const order of activeOrders) {
      const elapsedMinutes = Math.floor((nowMs - new Date(order.createdAt).getTime()) / 60000);
      const estMinutes = order.estimatedMinutes || 20;

      if (order.status === 'NEW' || order.status === 'RECEIVED') {
        newCount++;
      } else if (order.status === 'ACCEPTED') {
        acceptedCount++;
      } else if (order.status === 'PREPARING') {
        preparingCount++;
      } else if (order.status === 'READY') {
        readyCount++;
      }

      if (order.status !== 'READY' && elapsedMinutes >= estMinutes) {
        delayedCount++;
      }
    }

    return {
      activeCount: activeOrders.length,
      newCount,
      acceptedCount,
      preparingCount,
      readyCount,
      delayedCount,
    };
  }
}
