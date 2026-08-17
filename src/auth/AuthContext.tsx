import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setUser, clearUser, patchUser } from '../store/authSlice';
import type { AuthUser } from '../lib/authStorage';

export type { AuthUser };

interface AuthContextValue {
  user: AuthUser | null;
  login: (user: AuthUser) => void;
  logout: () => void;
  /** Merges a patch into the current session (e.g. after saving a signature) and persists it. */
  refreshUser: (patch: Partial<AuthUser>) => void;
}

/** Session state now lives in the Redux store (see src/store/authSlice.ts) — this hook is the stable call site. */
export function useAuth(): AuthContextValue {
  const user = useAppSelector((state) => state.auth.user);
  const dispatch = useAppDispatch();

  return {
    user,
    login: (nextUser) => dispatch(setUser(nextUser)),
    logout: () => dispatch(clearUser()),
    refreshUser: (patch) => dispatch(patchUser(patch)),
  };
}
