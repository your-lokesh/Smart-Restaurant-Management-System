import { apiFetch } from './client';

export interface RestaurantSettingsData {
  id: string;
  restaurantName: string;
  tagline: string;
  branchName: string;
  address: string;
  phone: string;
  email: string;
  currency: string;
  currencySymbol: string;
  taxRate: number;
  serviceChargeRate: number;
  enableServiceCharge: boolean;
  enableRounding: boolean;
  gstNumber: string;
  fssaiLicense: string;
  timezone: string;
  openingHours: string;
  receiptFooter: string;
  tableCount: number;
}

export async function fetchSettings(token: string | null): Promise<RestaurantSettingsData> {
  const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
  const res = await apiFetch<{ success: boolean; data: RestaurantSettingsData }>('/api/v1/settings', { headers });
  return res.data;
}

export async function updateSettingsApi(
  data: Partial<RestaurantSettingsData>,
  token: string | null
): Promise<RestaurantSettingsData> {
  const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
  const res = await apiFetch<{ success: boolean; message: string; data: RestaurantSettingsData }>('/api/v1/settings', {
    method: 'PUT',
    headers,
    body: JSON.stringify(data),
  });
  return res.data;
}
