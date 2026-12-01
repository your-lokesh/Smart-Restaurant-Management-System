import { apiFetch } from './client';

export interface StaffMember {
  id: string;
  userId: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  phone: string;
  position: string;
  shift: string;
  hourlyRate: number;
  hireDate: string;
  status: string;
  user: {
    id: string;
    email: string;
    username: string;
    isActive: boolean;
    lastLoginAt: string | null;
    role: {
      id: string;
      name: string;
      displayName: string;
    };
  };
}

export async function fetchStaffList(token: string | null): Promise<StaffMember[]> {
  const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
  const res = await apiFetch<{ success: boolean; data: StaffMember[] }>('/api/v1/staff', { headers });
  return res.data;
}
