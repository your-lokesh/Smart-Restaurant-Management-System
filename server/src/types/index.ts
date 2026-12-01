export interface HealthCheckResponse {
  status: 'ok' | 'degraded' | 'error';
  service: string;
  version: string;
  timestamp: string;
  uptime: number; // in seconds
  environment: string;
  system: {
    nodeVersion: string;
    platform: string;
    memoryUsageMB: number;
  };
  features: {
    dashboardMetrics: boolean;
    orderStream: boolean;
    tableManagement: boolean;
  };
}

export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  category: string;
}

export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'served' | 'paid' | 'cancelled';
export type PaymentStatus = 'paid' | 'unpaid' | 'refunded';
export type TableStatus = 'available' | 'occupied' | 'reserved' | 'cleaning';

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

export interface DashboardStatsResponse {
  summary: RevenueSummary;
  salesChart: {
    today: SalesChartDataPoint[];
    weekly: SalesChartDataPoint[];
    monthly: SalesChartDataPoint[];
  };
  recentOrders: Order[];
  tables: TableSummary[];
  popularDishes: {
    id: string;
    name: string;
    category: string;
    orderCount: number;
    revenue: number;
    inStock: boolean;
  }[];
}
