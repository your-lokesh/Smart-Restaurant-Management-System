import { apiFetch } from './client';
import { AuthUser, DemoAccount } from '../types/auth';

export async function loginApi(emailOrUsername: string, password: string): Promise<{ token: string; user: AuthUser }> {
  const response = await apiFetch<{
    success: boolean;
    data: { token: string; user: AuthUser };
  }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ emailOrUsername, password }),
  });
  return response.data;
}

export async function logoutApi(token: string): Promise<void> {
  await apiFetch('/api/auth/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function getMeApi(token: string): Promise<AuthUser> {
  const response = await apiFetch<{ success: boolean; data: AuthUser }>('/api/auth/me', {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

export async function getDemoAccountsApi(): Promise<DemoAccount[]> {
  const response = await apiFetch<{ success: boolean; data: DemoAccount[] }>('/api/auth/demo-accounts', {
    method: 'GET',
  });
  return response.data;
}
