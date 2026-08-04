import { QueryClient } from '@tanstack/react-query';

/**
 * A single shared instance so non-component code (like the offline queue
 * flush in `offlineSim.ts`) can invalidate cached data too, not just React
 * components inside the provider tree.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});
