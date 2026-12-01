export type DiscountType = 'NONE' | 'PERCENTAGE' | 'FLAT';
export type PaymentMethod = 'CASH' | 'SIMULATED_UPI';
export type BillStatus = 'PENDING' | 'PARTIALLY_PAID' | 'PAID' | 'CANCELLED';

export interface BillItemDTO {
  id: string;
  name: string;
  price: number;
  quantity: number;
  specialNotes?: string | null;
  total: number;
}

export interface PaymentDTO {
  id: string;
  paymentNumber: string;
  billId: string;
  paymentMethod: PaymentMethod;
  amount: number;
  status: string;
  transactionRef: string;
  tenderedAmount?: number | null;
  changeReturned?: number | null;
  upiVpa?: string | null;
  upiSimulatedRef?: string | null;
  isSimulated: boolean;
  simulatedNote?: string | null;
  splitNumber?: number | null;
  receivedById?: string | null;
  receivedByName?: string | null;
  notes?: string | null;
  createdAt: string;
}

export interface BillSplitDTO {
  id: string;
  billId: string;
  splitNumber: number;
  shareAmount: number;
  status: string;
  paidAt?: string | null;
  paymentId?: string | null;
}

export interface BillDTO {
  id: string;
  invoiceNumber: string;
  orderId: string;
  orderNumber: string;
  tableId: string;
  tableNumber: number;
  section: string;
  customerName?: string | null;
  customerPhone?: string | null;
  items: BillItemDTO[];

  foodSubtotal: number;
  discountType: DiscountType;
  discountRate: number;
  discountAmount: number;
  discountReason?: string | null;
  taxableAmount: number;
  gstRate: number;
  cgstAmount: number;
  sgstAmount: number;
  totalGst: number;
  serviceChargeRate: number;
  serviceChargeAmount: number;
  roundingAdjustment: number;
  finalAmount: number;
  paidAmount: number;
  balanceAmount: number;

  status: BillStatus;
  isSplit: boolean;
  splitCount: number;
  splits: BillSplitDTO[];
  payments: PaymentDTO[];

  restaurantName: string;
  restaurantAddress: string;
  restaurantPhone: string;
  restaurantEmail: string;
  gstNumber: string;
  fssaiLicense: string;
  receiptFooter: string;

  createdById?: string | null;
  paidAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BillableOrderDTO {
  id: string;
  orderNumber: string;
  tableId: string;
  tableNumber: number;
  section: string;
  customerName?: string | null;
  status: string;
  itemsCount: number;
  subtotal: number;
  createdAt: string;
}

export interface SimulatedUPIQrResponse {
  upiUri: string;
  qrCodeDataUrl: string;
  payeeName: string;
  payeeVpa: string;
  amount: number;
  invoiceNumber: string;
  isSimulated: boolean;
  simulatedDisclaimer: string;
}

export interface GenerateBillPayload {
  orderId: string;
  discountType?: DiscountType;
  discountValue?: number;
  discountReason?: string;
  enableServiceCharge?: boolean;
  serviceChargeRate?: number;
  enableRounding?: boolean;
}

export interface ProcessPaymentPayload {
  billId: string;
  paymentMethod: PaymentMethod;
  amount: number;
  tenderedAmount?: number;
  splitNumber?: number;
  notes?: string;
}

export interface BillingHistoryFilterParams {
  status?: string;
  paymentMethod?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface BillingStatsDTO {
  todayRevenue: number;
  cashRevenue: number;
  simulatedUpiRevenue: number;
  totalBillsToday: number;
  paidBillsCount: number;
  pendingBillsCount: number;
  averageBillValue: number;
}
