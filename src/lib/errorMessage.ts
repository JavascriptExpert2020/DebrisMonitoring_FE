import { isAxiosError } from 'axios';

/** True only for a real "not found" response — every other failure (500, network, etc.) should propagate. */
export function isNotFoundError(error: unknown): boolean {
  return isAxiosError(error) && error.response?.status === 404;
}

/** Extracts a human-readable message from an API/network error, falling back to a generic one. */
export function getErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  if (isAxiosError(error)) {
    const message = (error.response?.data as { message?: string } | undefined)?.message;
    if (message) return message;
    if (error.code === 'ERR_NETWORK' || !error.response) {
      return 'Cannot reach the server — check your connection and try again.';
    }
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
