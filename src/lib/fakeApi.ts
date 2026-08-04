/**
 * Simulates real network latency for local fixture data so loading states
 * are exercised the same way they will be once `api.ts` calls a real backend.
 */
export function delay<T>(data: T, ms = 350): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
}
