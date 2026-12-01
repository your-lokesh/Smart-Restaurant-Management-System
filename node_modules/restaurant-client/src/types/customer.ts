import { Category, MenuItem } from './menu';

export interface CustomerTable {
  id: string;
  tableNumber: number;
  name: string;
  section: string;
  capacity: number;
  status: string;
  waiterName?: string;
}

export interface CustomerRestaurant {
  name: string;
  tagline: string;
  address: string;
  phone: string;
  currency: string;
  currencySymbol: string;
  taxRate: number;
  openingHours: string;
}

export interface CustomerMenuData {
  table: CustomerTable;
  restaurant: CustomerRestaurant;
  categories: Category[];
  items: MenuItem[];
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  spiceLevel?: string; // 'Mild' | 'Medium' | 'Spicy' | 'Extra Spicy'
  specialNotes?: string;
}

export interface PlacedOrderItem {
  id: string;
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  specialNotes: string | null;
}

export interface PlacedOrder {
  id: string;
  orderNumber: string;
  tableId: string;
  tableNumber: number;
  tableName: string | null;
  section: string;
  customerName: string | null;
  status: string;
  specialNotes: string | null;
  subtotal: number;
  tax: number;
  total: number;
  estimatedMinutes: number;
  createdAt: string;
  items: PlacedOrderItem[];
}
