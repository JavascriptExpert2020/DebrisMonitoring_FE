import { apiClient } from '../lib/apiClient';
import type { AuthUser } from './AuthContext';

interface LoginResponse {
  success: boolean;
  token: string;
  user: Omit<AuthUser, 'token'>;
}

export async function login(email: string, password: string): Promise<AuthUser> {
  const { data } = await apiClient.post<LoginResponse>('/auth/login', { email, password });
  return { ...data.user, token: data.token };
}
