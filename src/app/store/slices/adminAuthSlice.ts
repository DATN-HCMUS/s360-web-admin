import { createSlice, PayloadAction } from '@reduxjs/toolkit';

const ADMIN_ACCESS_TOKEN_KEY = 'admin_access_token';
const ADMIN_REFRESH_TOKEN_KEY = 'admin_refresh_token';
const ADMIN_ROLE_KEY = 'admin_role';

export interface AdminAuthState {
  accessToken: string | null;
  refreshToken: string | null;
  role: string | null;
  isAuthenticated: boolean;
}

const initialState: AdminAuthState = {
  accessToken: localStorage.getItem(ADMIN_ACCESS_TOKEN_KEY),
  refreshToken: localStorage.getItem(ADMIN_REFRESH_TOKEN_KEY),
  role: localStorage.getItem(ADMIN_ROLE_KEY),
  isAuthenticated: !!localStorage.getItem(ADMIN_ACCESS_TOKEN_KEY)
};

const adminAuthSlice = createSlice({
  name: 'adminAuth',
  initialState,
  reducers: {
    setAdminCredentials: (state, action: PayloadAction<{ accessToken: string; refreshToken: string; role: string }>) => {
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      state.role = action.payload.role;
      state.isAuthenticated = true;
      localStorage.setItem(ADMIN_ACCESS_TOKEN_KEY, action.payload.accessToken);
      localStorage.setItem(ADMIN_REFRESH_TOKEN_KEY, action.payload.refreshToken);
      localStorage.setItem(ADMIN_ROLE_KEY, action.payload.role);
    },
    logoutAdmin: (state) => {
      state.accessToken = null;
      state.refreshToken = null;
      state.role = null;
      state.isAuthenticated = false;
      localStorage.removeItem(ADMIN_ACCESS_TOKEN_KEY);
      localStorage.removeItem(ADMIN_REFRESH_TOKEN_KEY);
      localStorage.removeItem(ADMIN_ROLE_KEY);
    }
  }
});

export const { setAdminCredentials, logoutAdmin } = adminAuthSlice.actions;
export default adminAuthSlice.reducer;

