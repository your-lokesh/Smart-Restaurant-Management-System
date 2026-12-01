export type ServiceRequestType = 'CALL_WAITER' | 'WATER' | 'BILL' | 'GENERAL';
export type ServiceRequestStatus = 'PENDING' | 'ACKNOWLEDGED' | 'RESOLVED' | 'CANCELLED';

export interface ServiceRequestDTO {
  id: string;
  tableId: string;
  tableNumber: number;
  tableName: string | null;
  section: string;
  requestType: ServiceRequestType;
  status: ServiceRequestStatus;
  notes: string | null;
  assignedStaffId: string | null;
  assignedStaffName: string | null;
  elapsedMinutes: number;
  createdAt: string;
  resolvedAt: string | null;
}

export interface WaiterTableOverview {
  id: string;
  tableNumber: number;
  name: string | null;
  section: string;
  capacity: number;
  status: string;
  currentGuestCount: number;
  occupiedSince: string | null;
  activeOrderId: string | null;
  assignedWaiterId: string | null;
  assignedWaiterName: string | null;
  activeOrders: Array<{
    id: string;
    orderNumber: string;
    status: string;
    itemCount: number;
    total: number;
    createdAt: string;
  }>;
  pendingRequests: ServiceRequestDTO[];
}

export interface WaiterStats {
  myAssignedTablesCount: number;
  totalOccupiedCount: number;
  pendingRequestsCount: number;
  readyOrdersCount: number;
}
