import apiClient from './client';

interface LoginPayload { email: string; password: string; }
interface AuthResponse { user: { id: string; email: string; name: string; role: 'admin' | 'viewer' }; accessToken: string; }

export async function loginApi(payload: LoginPayload): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>('/auth/login', payload);
  return data;
}

export async function logoutApi(): Promise<void> {
  await apiClient.post('/auth/logout');
}

export async function refreshApi(): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>('/auth/refresh');
  return data;
}

export async function getMeApi() {
  const { data } = await apiClient.get('/auth/me');
  return data;
}
