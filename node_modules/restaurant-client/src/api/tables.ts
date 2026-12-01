import { apiFetch } from './client';
import { RestaurantTable, TableStats, CreateTablePayload, UpdateTablePayload, TableStatus, TableSection } from '../types/table';

export async function fetchTablesApi(
  token: string,
  filters?: { search?: string; status?: TableStatus | 'ALL'; section?: TableSection | 'ALL' }
): Promise<RestaurantTable[]> {
  const params = new URLSearchParams();
  if (filters?.search) params.append('search', filters.search);
  if (filters?.status && filters.status !== 'ALL') params.append('status', filters.status);
  if (filters?.section && filters.section !== 'ALL') params.append('section', filters.section);

  const queryString = params.toString() ? `?${params.toString()}` : '';

  const response = await apiFetch<{ success: boolean; data: RestaurantTable[] }>(
    `/api/v1/tables${queryString}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return response.data;
}

export async function fetchTableStatsApi(token: string): Promise<TableStats> {
  const response = await apiFetch<{ success: boolean; data: TableStats }>('/api/v1/tables/stats', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

export async function createTableApi(token: string, payload: CreateTablePayload): Promise<RestaurantTable> {
  const response = await apiFetch<{ success: boolean; message: string; data: RestaurantTable }>(
    '/api/v1/tables',
    {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return response.data;
}

export async function updateTableApi(token: string, id: string, payload: UpdateTablePayload): Promise<RestaurantTable> {
  const response = await apiFetch<{ success: boolean; message: string; data: RestaurantTable }>(
    `/api/v1/tables/${id}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return response.data;
}

export async function deleteTableApi(token: string, id: string): Promise<{ success: boolean; message: string }> {
  return await apiFetch<{ success: boolean; message: string }>(`/api/v1/tables/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function updateTableStatusApi(token: string, id: string, status: TableStatus): Promise<RestaurantTable> {
  const response = await apiFetch<{ success: boolean; message: string; data: RestaurantTable }>(
    `/api/v1/tables/${id}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return response.data;
}

export async function assignWaiterApi(token: string, id: string, assignedWaiterId: string | null): Promise<RestaurantTable> {
  const response = await apiFetch<{ success: boolean; message: string; data: RestaurantTable }>(
    `/api/v1/tables/${id}/assign-waiter`,
    {
      method: 'PATCH',
      body: JSON.stringify({ assignedWaiterId }),
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return response.data;
}

export async function fetchStaffOptionsApi(token: string) {
  const response = await apiFetch<{
    success: boolean;
    data: Array<{
      id: string;
      employeeId: string;
      firstName: string;
      lastName: string;
      position: string;
      user: { role: { name: string } };
    }>;
  }>('/api/v1/staff', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}
