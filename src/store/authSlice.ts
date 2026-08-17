import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AuthUser } from '../lib/authStorage';

export interface AuthState {
  user: AuthUser | null;
}

const initialState: AuthState = { user: null };

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<AuthUser>) {
      state.user = action.payload;
    },
    clearUser(state) {
      state.user = null;
    },
    patchUser(state, action: PayloadAction<Partial<AuthUser>>) {
      if (state.user) Object.assign(state.user, action.payload);
    },
  },
});

export const { setUser, clearUser, patchUser } = authSlice.actions;
export default authSlice.reducer;
