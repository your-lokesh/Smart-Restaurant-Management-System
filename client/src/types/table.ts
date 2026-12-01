export type TableStatus = 'AVAILABLE' | 'OCCUPIED' | 'RESERVED' | 'CLEANING';
export type TableSection = 'MAIN_DINING' | 'PATIO' | 'VIP_LOUNGE' | 'BAR';
export type TableShape = 'SQUARE' | 'ROUND' | 'RECTANGLE';

export interface AssignedWaiter {
  id: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  phone?: string;
  position?: string;
}

export interface RestaurantTable {
  id: string;
  tableNumber: number;
  name: string | null;
  capacity: number;
  status: TableStatus;
  section: TableSection;
  shape: TableShape;
  assignedWaiterId: string | null;
  assignedWaiter: AssignedWaiter | null;
  currentGuestCount: number;
  occupiedSince: string | null;
  reservationNotes: string | null;
  activeOrderId: string | null;
  posX: number;
  posY: number;
  createdAt: string;
  updatedAt: string;
}

export interface TableStats {
  totalTables: number;
  occupied: number;
  available: number;
  reserved: number;
  cleaning: number;
  totalCapacity: number;
  seatedGuests: number;
  occupancyRate: number;
}

export interface CreateTablePayload {
  tableNumber: number;
  name?: string;
  capacity: number;
  status?: TableStatus;
  section?: TableSection;
  shape?: TableShape;
  assignedWaiterId?: string | null;
  posX?: number;
  posY?: number;
}

export interface UpdateTablePayload {
  tableNumber?: number;
  name?: string;
  capacity?: number;
  status?: TableStatus;
  section?: TableSection;
  shape?: TableShape;
  assignedWaiterId?: string | null;
  currentGuestCount?: number;
  reservationNotes?: string | null;
  activeOrderId?: string | null;
  posX?: number;
  posY?: number;
}
