import axios from 'axios';
import { getStoredToken } from './authStorage';
import { store } from '../store/store';
import { clearUser } from '../store/authSlice';

/** The single place that knows the real backend's base URL — every feature's api.ts calls through here. */
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
});

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }
  return config;
});

/**
 * A 401 from any endpoint other than login itself means the session is
 * invalid/expired — clear it and send the user back to the login screen
 * instead of leaving every page to fail silently with a stale token.
 */
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest = error.config?.url?.includes('/auth/login');
    if (error.response?.status === 401 && !isLoginRequest) {
      store.dispatch(clearUser());
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);
