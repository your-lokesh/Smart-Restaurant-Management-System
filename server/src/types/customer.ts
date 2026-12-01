export interface CustomerTableInfo {
  id: string;
  tableNumber: number;
  name: string | null;
  section: string;
  capacity: number;
  status: string;
}

export interface CustomerRestaurantInfo {
  name: string;
  tagline: string;
  address: string;
  phone: string;
  currency: string;
  currencySymbol: string;
  taxRate: number;
  openingHours: string;
}

export interface CustomerOrderItemInput {
  menuItemId: string;
  quantity: number;
  specialNotes?: string;
}

export interface PlaceOrderDTO {
  tableId: string;
  customerName?: string;
  customerPhone?: string;
  specialNotes?: string;
  items: CustomerOrderItemInput[];
}

export interface OrderConfirmationDTO {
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
  items: Array<{
    id: string;
    menuItemId: string;
    name: string;
    price: number;
    quantity: number;
    specialNotes: string | null;
  }>;
}
