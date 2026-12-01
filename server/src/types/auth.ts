import { Request } from 'express';

export interface JWTPayload {
  userId: string;
  email: string;
  username: string;
  role: string;
  permissions: string[];
}

export interface AuthenticatedRequest extends Request {
  user?: JWTPayload;
}

export interface SafeStaff {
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

export interface SafeUser {
  id: string;
  email: string;
  username: string;
  role: string;
  roleDisplayName: string;
  permissions: string[];
  isActive: boolean;
  lastLoginAt: Date | null;
  staff?: SafeStaff | null;
}

export interface LoginResponse {
  token: string;
  user: SafeUser;
}

export interface DemoAccountInfo {
  role: string;
  roleDisplayName: string;
  email: string;
  username: string;
  name: string;
  position: string;
  allowedAreas: string[];
  restrictedAreas: string[];
}
