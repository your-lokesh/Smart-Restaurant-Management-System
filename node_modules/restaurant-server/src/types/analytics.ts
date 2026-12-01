export type DateRangePreset = 'today' | '7d' | '30d' | 'month' | 'all';

export interface AnalyticsFilter {
  range?: DateRangePreset;
  startDate?: string;
  endDate?: string;
}

export interface RevenueMetric {
  dailyRevenue: number;
  weeklyRevenue: number;
  monthlyRevenue: number;
  periodRevenue: number;
  totalOrders: number;
  completedOrdersCount: number;
  averageOrderValue: number;
}

export interface FoodPerformanceItem {
  id: string;
  name: string;
  categoryName: string;
  price: number;
  quantitySold: number;
  revenue: number;
}

export interface CategoryRevenueItem {
  categoryId: string;
  categoryName: string;
  quantitySold: number;
  revenue: number;
  percentage: number;
}

export interface PaymentMethodStats {
  method: string;
  totalAmount: number;
  transactionCount: number;
  percentage: number;
}

export interface TableOccupancyStats {
  totalTables: number;
  occupiedTables: number;
  availableTables: number;
  reservedTables: number;
  cleaningTables: number;
  occupancyRate: number; // percentage (0 - 100)
  totalCapacity: number;
  currentGuestsSeated: number;
}

export interface RevenueTrendPoint {
  date: string; // "2026-11-25"
  label: string; // "Nov 25"
  revenue: number;
  orders: number;
  cashRevenue: number;
  upiRevenue: number;
}

export interface FeedbackSummaryDTO {
  averageOverall: number;
  averageFood: number;
  averageService: number;
  totalReviews: number;
  distribution: {
    stars5: number;
    stars4: number;
    stars3: number;
    stars2: number;
    stars1: number;
  };
}

export interface CustomerFeedbackDTO {
  id: string;
  tableId?: string | null;
  tableNumber?: number | null;
  section?: string | null;
  orderId?: string | null;
  orderNumber?: string | null;
  customerName?: string | null;
  customerPhone?: string | null;
  foodRating: number;
  serviceRating: number;
  overallRating: number;
  writtenReview?: string | null;
  createdAt: string;
}

export interface SubmitFeedbackPayload {
  tableId?: string;
  orderId?: string;
  customerName?: string;
  customerPhone?: string;
  foodRating: number;
  serviceRating: number;
  overallRating: number;
  writtenReview?: string;
}

export interface AnalyticsOverviewResponse {
  filter: {
    range: string;
    startDate: string;
    endDate: string;
  };
  metrics: RevenueMetric;
  tableOccupancy: TableOccupancyStats;
  paymentStatistics: {
    cash: PaymentMethodStats;
    simulatedUpi: PaymentMethodStats;
    totalCollected: number;
    totalTransactions: number;
  };
  categoryRevenue: CategoryRevenueItem[];
  bestSellingFoods: FoodPerformanceItem[];
  leastSellingFoods: FoodPerformanceItem[];
  revenueTrend: RevenueTrendPoint[];
  feedbackSummary: FeedbackSummaryDTO;
  recentReviews: CustomerFeedbackDTO[];
}
