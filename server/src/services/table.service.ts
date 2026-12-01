import prisma from '../db/prisma.js';
import { CreateTableDto, UpdateTableDto, TableFilters, TableStatus } from '../types/table.js';

export class TableService {
  public static async getAllTables(filters: TableFilters = {}) {
    const { search, status, section } = filters;

    const where: Record<string, unknown> = {};

    if (status) {
      where.status = status;
    }

    if (section) {
      where.section = section;
    }

    if (search) {
      const parsedNum = parseInt(search, 10);
      where.OR = [
        ...(isNaN(parsedNum) ? [] : [{ tableNumber: parsedNum }]),
        { name: { contains: search } },
        { reservationNotes: { contains: search } },
        {
          assignedWaiter: {
            OR: [
              { firstName: { contains: search } },
              { lastName: { contains: search } },
              { employeeId: { contains: search } },
            ],
          },
        },
      ];
    }

    const tables = await prisma.restaurantTable.findMany({
      where,
      include: {
        assignedWaiter: {
          select: {
            id: true,
            employeeId: true,
            firstName: true,
            lastName: true,
            phone: true,
            position: true,
          },
        },
      },
      orderBy: { tableNumber: 'asc' },
    });

    return tables;
  }

  public static async getTableById(id: string) {
    const table = await prisma.restaurantTable.findUnique({
      where: { id },
      include: {
        assignedWaiter: {
          select: {
            id: true,
            employeeId: true,
            firstName: true,
            lastName: true,
            phone: true,
            position: true,
          },
        },
      },
    });

    if (!table) {
      throw { statusCode: 404, message: `Table with ID ${id} not found.` };
    }

    return table;
  }

  public static async createTable(dto: CreateTableDto) {
    // Validation: tableNumber must be a positive integer
    if (!dto.tableNumber || dto.tableNumber <= 0) {
      throw { statusCode: 400, message: 'Table number must be a positive integer greater than zero.' };
    }

    // Validation: capacity must be >= 1
    if (!dto.capacity || dto.capacity < 1) {
      throw { statusCode: 400, message: 'Seating capacity must be at least 1 person.' };
    }

    // Validation: check uniqueness
    const existing = await prisma.restaurantTable.findUnique({
      where: { tableNumber: Number(dto.tableNumber) },
    });

    if (existing) {
      throw { statusCode: 409, message: `Table #${dto.tableNumber} already exists in the dining floor plan.` };
    }

    const created = await prisma.restaurantTable.create({
      data: {
        tableNumber: Number(dto.tableNumber),
        name: dto.name || `Table ${dto.tableNumber}`,
        capacity: Number(dto.capacity),
        status: dto.status || 'AVAILABLE',
        section: dto.section || 'MAIN_DINING',
        shape: dto.shape || 'SQUARE',
        assignedWaiterId: dto.assignedWaiterId || null,
        posX: dto.posX ?? 0,
        posY: dto.posY ?? 0,
      },
      include: {
        assignedWaiter: true,
      },
    });

    return created;
  }

  public static async updateTable(id: string, dto: UpdateTableDto) {
    const table = await prisma.restaurantTable.findUnique({ where: { id } });
    if (!table) {
      throw { statusCode: 404, message: `Table with ID ${id} not found.` };
    }

    // If changing tableNumber, check uniqueness
    if (dto.tableNumber && dto.tableNumber !== table.tableNumber) {
      const conflict = await prisma.restaurantTable.findUnique({
        where: { tableNumber: Number(dto.tableNumber) },
      });
      if (conflict) {
        throw { statusCode: 409, message: `Table #${dto.tableNumber} already exists.` };
      }
    }

    // Auto-manage timing and guests on status change
    const updateData: Record<string, unknown> = { ...dto };

    if (dto.status === 'OCCUPIED' && table.status !== 'OCCUPIED' && !dto.occupiedSince) {
      updateData.occupiedSince = new Date();
    } else if (dto.status === 'AVAILABLE' && table.status !== 'AVAILABLE') {
      updateData.occupiedSince = null;
      updateData.activeOrderId = null;
      updateData.currentGuestCount = 0;
    } else if (dto.status === 'CLEANING') {
      updateData.occupiedSince = null;
      updateData.activeOrderId = null;
      updateData.currentGuestCount = 0;
    }

    if (dto.capacity !== undefined) updateData.capacity = Number(dto.capacity);
    if (dto.tableNumber !== undefined) updateData.tableNumber = Number(dto.tableNumber);
    if (dto.currentGuestCount !== undefined) updateData.currentGuestCount = Number(dto.currentGuestCount);

    const updated = await prisma.restaurantTable.update({
      where: { id },
      data: updateData,
      include: {
        assignedWaiter: true,
      },
    });

    return updated;
  }

  public static async deleteTable(id: string) {
    const table = await prisma.restaurantTable.findUnique({ where: { id } });
    if (!table) {
      throw { statusCode: 404, message: `Table with ID ${id} not found.` };
    }

    // Guard: Prevent deletion of tables with active orders!
    if (table.activeOrderId || (table.status === 'OCCUPIED' && table.currentGuestCount > 0)) {
      throw {
        statusCode: 400,
        message: `Deletion Blocked: Table #${table.tableNumber} currently has an active order (${table.activeOrderId || 'Dine-In In-Progress'}). Settle or transfer the order before deleting this table.`,
      };
    }

    await prisma.restaurantTable.delete({ where: { id } });
    return { success: true, message: `Table #${table.tableNumber} deleted successfully.` };
  }

  public static async updateStatus(id: string, status: TableStatus) {
    return this.updateTable(id, { status });
  }

  public static async assignWaiter(id: string, assignedWaiterId: string | null) {
    return this.updateTable(id, { assignedWaiterId });
  }

  public static async updatePositions(positions: { id: string; posX: number; posY: number }[]) {
    const updates = positions.map((p) =>
      prisma.restaurantTable.update({
        where: { id: p.id },
        data: { posX: p.posX, posY: p.posY },
      })
    );
    await prisma.$transaction(updates);
    return { success: true, updatedCount: positions.length };
  }

  public static async getTableStats() {
    const tables = await prisma.restaurantTable.findMany();

    const totalTables = tables.length;
    const occupied = tables.filter((t) => t.status === 'OCCUPIED').length;
    const available = tables.filter((t) => t.status === 'AVAILABLE').length;
    const reserved = tables.filter((t) => t.status === 'RESERVED').length;
    const cleaning = tables.filter((t) => t.status === 'CLEANING').length;

    const totalCapacity = tables.reduce((acc, t) => acc + t.capacity, 0);
    const seatedGuests = tables.reduce((acc, t) => acc + t.currentGuestCount, 0);
    const occupancyRate = totalTables > 0 ? Math.round((occupied / totalTables) * 100) : 0;

    return {
      totalTables,
      occupied,
      available,
      reserved,
      cleaning,
      totalCapacity,
      seatedGuests,
      occupancyRate,
    };
  }
}
