import type { Role } from '../types/domain';
import { canAccessWebDashboard } from './roles';

/** Shared by the Redux auth store (reads/writes the full session) and apiClient (reads just the token). */
export const AUTH_STORAGE_KEY = 'debris-monitoring:auth-user';

export interface AuthUser {
  id: string;
  name: string;
  role: Role;
  /** Which projects this session can work — mirrors the AppUser record picked at login. */
  projectIds: string[];
  signatureDataUrl?: string;
  /** JWT issued by POST /api/auth/login — sent as a Bearer token by apiClient. */
  token: string;
}

export function getStoredToken(): string | null {
  const raw = localStorage.getItem(AUTH_STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { token?: string };
    return parsed.token ?? null;
  } catch {
    return null;
  }
}

/** Reads and validates the persisted session — a role that lost dashboard access invalidates the stored user. */
export function readStoredAuthUser(): AuthUser | null {
  const raw = localStorage.getItem(AUTH_STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as AuthUser;
    return canAccessWebDashboard(parsed.role) ? parsed : null;
  } catch {
    return null;
  }
}

export function writeStoredAuthUser(user: AuthUser | null): void {
  if (user) {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }
}
