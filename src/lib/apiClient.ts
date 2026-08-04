import axios from 'axios';

/**
 * The single place that knows the real backend's base URL. Feature `api.ts`
 * files currently return local fixtures via `fakeApi.ts`'s `delay()`; once the
 * backend exists, swap each fetch function's body to use this client instead
 * — callers (React Query hooks/components) do not change.
 */
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
});
