export type TableStatus = 'AVAILABLE' | 'OCCUPIED' | 'RESERVED' | 'CLEANING';
export type TableSection = 'MAIN_DINING' | 'PATIO' | 'VIP_LOUNGE' | 'BAR';
export type TableShape = 'SQUARE' | 'ROUND' | 'RECTANGLE';

export interface CreateTableDto {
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

export interface UpdateTableDto {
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
  occupiedSince?: Date | null;
  posX?: number;
  posY?: number;
}

export interface TableFilters {
  search?: string;
  status?: TableStatus;
  section?: TableSection;
}
