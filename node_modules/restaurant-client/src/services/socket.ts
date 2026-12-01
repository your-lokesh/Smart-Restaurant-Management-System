import { io, Socket } from 'socket.io-client';
import { KitchenOrderTicket } from '../types/kitchen';

let socket: Socket | null = null;

export interface OrderStatusUpdatedEvent {
  orderId: string;
  orderNumber: string;
  previousStatus: string;
  status: string;
  tableId: string;
  tableNumber: number;
  tableName: string | null;
  section: string;
  updatedAt: string;
}

export function getSocket(): Socket {
  if (!socket) {
    const serverUrl = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
      ? 'http://localhost:5000'
      : window.location.origin;

    socket = io(serverUrl, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });

    socket.on('connect', () => {
      console.log('[Socket.IO] Connected to Kitchen Gateway:', socket?.id);
    });

    socket.on('disconnect', (reason) => {
      console.log('[Socket.IO] Disconnected:', reason);
    });
  }

  return socket;
}

export function onNewOrder(callback: (order: KitchenOrderTicket) => void): () => void {
  const s = getSocket();
  s.on('order:new', callback);
  return () => {
    s.off('order:new', callback);
  };
}

export function onOrderStatusUpdated(callback: (event: OrderStatusUpdatedEvent) => void): () => void {
  const s = getSocket();
  s.on('order:status_updated', callback);
  return () => {
    s.off('order:status_updated', callback);
  };
}

export function onServiceRequestCreated(callback: (req: any) => void): () => void {
  const s = getSocket();
  s.on('service:request_created', callback);
  return () => {
    s.off('service:request_created', callback);
  };
}

export function onServiceRequestUpdated(callback: (req: any) => void): () => void {
  const s = getSocket();
  s.on('service:request_updated', callback);
  return () => {
    s.off('service:request_updated', callback);
  };
}
