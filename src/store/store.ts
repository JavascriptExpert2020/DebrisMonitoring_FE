import { configureStore } from '@reduxjs/toolkit';
import authReducer, { type AuthState } from './authSlice';
import { readStoredAuthUser, writeStoredAuthUser } from '../lib/authStorage';

/**
 * Factory rather than only a singleton so tests can create isolated stores
 * (the singleton below is a module-level object — importing it in a test
 * would share state and localStorage-sync wiring across every test case).
 */
export function createAuthStore(preloadedState?: { auth: AuthState }) {
  const store = configureStore({
    reducer: { auth: authReducer },
    preloadedState: preloadedState ?? { auth: { user: readStoredAuthUser() } },
  });

  let lastUser = store.getState().auth.user;
  store.subscribe(() => {
    const user = store.getState().auth.user;
    if (user === lastUser) return;
    lastUser = user;
    writeStoredAuthUser(user);
  });

  return store;
}

export const store = createAuthStore();

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
