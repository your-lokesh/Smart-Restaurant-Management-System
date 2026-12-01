export type RoleName = 'ADMIN' | 'MANAGER' | 'WAITER' | 'KITCHEN' | 'CASHIER';

export interface StaffProfile {
  id: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  phone: string;
  position: string;
  shift: string;
  hourlyRate: number;
  status: string;
}

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  role: RoleName;
  roleDisplayName: string;
  permissions: string[];
  isActive: boolean;
  lastLoginAt: string | null;
  staff: StaffProfile | null;
}

export interface DemoAccount {
  role: RoleName;
  roleDisplayName: string;
  email: string;
  username: string;
  name: string;
  position: string;
  allowedAreas: string[];
  restrictedAreas: string[];
}
