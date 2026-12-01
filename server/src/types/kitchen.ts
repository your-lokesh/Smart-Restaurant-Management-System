export type KitchenOrderStatus =
  | 'NEW'
  | 'ACCEPTED'
  | 'PREPARING'
  | 'READY'
  | 'SERVED'
  | 'COMPLETED'
  | 'CANCELLED';

export interface KitchenOrderItem {
  id: string;
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  specialNotes: string | null;
  isVeg: boolean;
  prepTimeMinutes: number;
  categoryName: string;
}

export interface KitchenOrderTicket {
  id: string;
  orderNumber: string;
  tableId: string;
  tableNumber: number;
  tableName: string | null;
  section: string;
  customerName: string | null;
  customerPhone: string | null;
  status: KitchenOrderStatus;
  specialNotes: string | null;
  subtotal: number;
  tax: number;
  total: number;
  estimatedMinutes: number;
  elapsedMinutes: number;
  isDelayed: boolean;
  createdAt: string;
  acceptedAt: string | null;
  preparedAt: string | null;
  readyAt: string | null;
  items: KitchenOrderItem[];
}

export interface KitchenStats {
  activeCount: number;
  newCount: number;
  acceptedCount: number;
  preparingCount: number;
  readyCount: number;
  delayedCount: number;
}
