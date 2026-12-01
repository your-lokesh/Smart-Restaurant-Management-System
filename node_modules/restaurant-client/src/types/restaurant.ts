export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'served' | 'paid' | 'cancelled';
export type PaymentStatus = 'paid' | 'unpaid' | 'refunded';
export type TableStatus = 'available' | 'occupied' | 'reserved' | 'cleaning';

export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  category: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  tableNumber: number;
  customerName: string;
  customerPhone?: string;
  items: OrderItem[];
  totalAmount: number;
  taxAmount: number;
  discountAmount: number;
  finalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  orderType: 'dine-in' | 'takeaway' | 'delivery';
  createdAt: string;
  updatedAt: string;
  notes?: string;
}

export interface TableSummary {
  tableNumber: number;
  capacity: number;
  status: TableStatus;
  currentOrderId?: string;
  guestCount?: number;
  occupiedSince?: string;
  serverName?: string;
}

export interface RevenueSummary {
  todayRevenue: number;
  todayGrowthPercentage: number;
  weeklyRevenue: number;
  monthlyRevenue: number;
  averageOrderValue: number;
  aovGrowthPercentage: number;
  totalOrdersToday: number;
  ordersGrowthPercentage: number;
  activeTablesCount: number;
  totalTablesCount: number;
  occupancyRate: number;
}

export interface SalesChartDataPoint {
  time: string;
  sales: number;
  orders: number;
  dineIn: number;
  takeaway: number;
}

export interface PopularDish {
  id: string;
  name: string;
  category: string;
  orderCount: number;
  revenue: number;
  inStock: boolean;
}

export interface DashboardData {
  summary: RevenueSummary;
  salesChart: {
    today: SalesChartDataPoint[];
    weekly: SalesChartDataPoint[];
    monthly: SalesChartDataPoint[];
  };
  recentOrders: Order[];
  tables: TableSummary[];
  popularDishes: PopularDish[];
}

export interface BackendHealth {
  status: 'ok' | 'degraded' | 'error' | 'offline';
  service: string;
  version: string;
  timestamp: string;
  uptime: number;
  environment: string;
  system?: {
    nodeVersion: string;
    platform: string;
    memoryUsageMB: number;
  };
  features?: {
    dashboardMetrics: boolean;
    orderStream: boolean;
    tableManagement: boolean;
  };
  latencyMs?: number;
}

export type NavigationKey = 
  | 'dashboard' 
  | 'live-orders' 
  | 'table-layout' 
  | 'kitchen-kds' 
  | 'billing'
  | 'menu-catalog' 
  | 'inventory' 
  | 'analytics' 
  | 'staff-management' 
  | 'settings';
