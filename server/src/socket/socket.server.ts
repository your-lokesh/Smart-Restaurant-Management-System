import { Server as HttpServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { config } from '../config/env.js';

let io: SocketIOServer | null = null;

export interface OrderStatusUpdateEvent {
  orderId: string;
  orderNumber: string;
  previousStatus: string;
  status: 'NEW' | 'ACCEPTED' | 'PREPARING' | 'READY' | 'SERVED' | 'COMPLETED' | 'CANCELLED';
  tableId: string;
  tableNumber: number;
  tableName: string | null;
  section: string;
  updatedAt: string;
}

export const initSocketServer = (httpServer: HttpServer): SocketIOServer => {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: [config.CLIENT_ORIGIN, 'http://localhost:5173', 'http://127.0.0.1:5173', '*'],
      methods: ['GET', 'POST', 'PATCH'],
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  io.on('connection', (socket: Socket) => {
    console.log(`[Socket.IO] Client connected: ${socket.id} (Total: ${io?.engine.clientsCount})`);

    // Optional: allow client to join specific roles/rooms (e.g. 'kitchen', 'waiter', 'admin')
    socket.on('join:room', (room: string) => {
      socket.join(room);
      console.log(`[Socket.IO] Client ${socket.id} joined room: ${room}`);
    });

    socket.on('disconnect', (reason) => {
      console.log(`[Socket.IO] Client disconnected: ${socket.id} (Reason: ${reason})`);
    });
  });

  return io;
};

export const getIO = (): SocketIOServer => {
  if (!io) {
    throw new Error('Socket.IO has not been initialized. Call initSocketServer first.');
  }
  return io;
};

export const broadcastNewOrder = (order: any) => {
  try {
    if (io) {
      console.log(`[Socket.IO] Emitting 'order:new' for Order #${order.orderNumber} (Table #${order.tableNumber || order.table?.tableNumber})`);
      io.emit('order:new', order);
    }
  } catch (err) {
    console.error('[Socket.IO] Failed to emit order:new:', err);
  }
};

export const broadcastOrderStatusUpdated = (payload: OrderStatusUpdateEvent) => {
  try {
    if (io) {
      console.log(`[Socket.IO] Emitting 'order:status_updated' for Order #${payload.orderNumber} -> ${payload.status}`);
      io.emit('order:status_updated', payload);
    }
  } catch (err) {
    console.error('[Socket.IO] Failed to emit order:status_updated:', err);
  }
};

export interface ServiceRequestEvent {
  id: string;
  tableId: string;
  tableNumber: number;
  tableName: string | null;
  section: string;
  requestType: 'CALL_WAITER' | 'WATER' | 'BILL' | 'GENERAL';
  status: 'PENDING' | 'ACKNOWLEDGED' | 'RESOLVED' | 'CANCELLED';
  notes: string | null;
  assignedStaffId?: string | null;
  assignedStaffName?: string | null;
  createdAt: string;
  updatedAt: string;
}

export const broadcastServiceRequestCreated = (payload: ServiceRequestEvent) => {
  try {
    if (io) {
      console.log(`[Socket.IO] Emitting 'service:request_created' for Table #${payload.tableNumber} (${payload.requestType})`);
      io.emit('service:request_created', payload);
    }
  } catch (err) {
    console.error('[Socket.IO] Failed to emit service:request_created:', err);
  }
};

export const broadcastServiceRequestUpdated = (payload: ServiceRequestEvent) => {
  try {
    if (io) {
      console.log(`[Socket.IO] Emitting 'service:request_updated' for Table #${payload.tableNumber} -> ${payload.status}`);
      io.emit('service:request_updated', payload);
    }
  } catch (err) {
    console.error('[Socket.IO] Failed to emit service:request_updated:', err);
  }
};

export const broadcastBillCreated = (bill: any) => {
  try {
    if (io) {
      console.log(`[Socket.IO] Emitting 'billing:bill_created' for Invoice #${bill.invoiceNumber} (Table #${bill.tableNumber || bill.table?.tableNumber})`);
      io.emit('billing:bill_created', bill);
    }
  } catch (err) {
    console.error('[Socket.IO] Failed to emit billing:bill_created:', err);
  }
};

export const broadcastPaymentCompleted = (payment: any) => {
  try {
    if (io) {
      console.log(`[Socket.IO] Emitting 'billing:payment_completed' for Ref #${payment.transactionRef} (Amount: ₹${payment.amount})`);
      io.emit('billing:payment_completed', payment);
    }
  } catch (err) {
    console.error('[Socket.IO] Failed to emit billing:payment_completed:', err);
  }
};

export const broadcastFeedbackCreated = (feedback: any) => {
  try {
    if (io) {
      console.log(`[Socket.IO] Emitting 'feedback:new' rating: ${feedback.overallRating}★`);
      io.emit('feedback:new', feedback);
    }
  } catch (err) {
    console.error('[Socket.IO] Failed to emit feedback:new:', err);
  }
};
