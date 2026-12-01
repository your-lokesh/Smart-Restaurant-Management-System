import { apiFetch } from './client';
import { MenuItem, Category, MenuStats, CreateMenuItemPayload, UpdateMenuItemPayload } from '../types/menu';

export async function fetchMenuItemsApi(
  token: string,
  filters?: { categoryId?: string; search?: string; isVeg?: boolean; isAvailable?: boolean }
): Promise<MenuItem[]> {
  const params = new URLSearchParams();
  if (filters?.categoryId && filters.categoryId !== 'ALL') params.append('categoryId', filters.categoryId);
  if (filters?.search && filters.search.trim()) params.append('search', filters.search.trim());
  if (filters?.isVeg !== undefined) params.append('isVeg', String(filters.isVeg));
  if (filters?.isAvailable !== undefined) params.append('isAvailable', String(filters.isAvailable));

  const query = params.toString() ? `?${params.toString()}` : '';
  const response = await apiFetch<{ success: boolean; data: MenuItem[] }>(`/api/v1/menu/items${query}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

export async function fetchCategoriesApi(token: string): Promise<Category[]> {
  const response = await apiFetch<{ success: boolean; data: Category[] }>('/api/v1/menu/categories', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

export async function fetchMenuStatsApi(token: string): Promise<MenuStats> {
  const response = await apiFetch<{ success: boolean; data: MenuStats }>('/api/v1/menu/stats', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

export async function createMenuItemApi(token: string, payload: CreateMenuItemPayload): Promise<MenuItem> {
  const response = await apiFetch<{ success: boolean; message: string; data: MenuItem }>('/api/v1/menu/items', {
    method: 'POST',
    body: JSON.stringify(payload),
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

export async function updateMenuItemApi(token: string, id: string, payload: UpdateMenuItemPayload): Promise<MenuItem> {
  const response = await apiFetch<{ success: boolean; message: string; data: MenuItem }>(`/api/v1/menu/items/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

export async function deleteMenuItemApi(token: string, id: string): Promise<{ success: boolean; message: string }> {
  return await apiFetch<{ success: boolean; message: string }>(`/api/v1/menu/items/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function toggleMenuItemAvailabilityApi(
  token: string,
  id: string
): Promise<{ success: boolean; isAvailable: boolean; message: string; data: MenuItem }> {
  return await apiFetch<{ success: boolean; isAvailable: boolean; message: string; data: MenuItem }>(
    `/api/v1/menu/items/${id}/availability`,
    {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
    }
  );
}

export async function createCategoryApi(token: string, name: string, description?: string): Promise<Category> {
  const response = await apiFetch<{ success: boolean; message: string; data: Category }>('/api/v1/menu/categories', {
    method: 'POST',
    body: JSON.stringify({ name, description }),
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

export async function uploadMenuImageApi(token: string, file: File): Promise<string> {
  const formData = new FormData();
  formData.append('image', file);

  const response = await fetch('/api/v1/menu/upload', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || 'Failed to upload image file.');
  }

  const json = await response.json();
  return json.data.url;
}
