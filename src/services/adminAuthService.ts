import apiClient from './api';
import type { ApiResponse } from 'types';
import { jwtDecode } from 'jwt-decode';

// ─── Request / Response types ──────────────────────────────────────────────────

export interface AdminLoginRequest {
  email: string;
  password: string;
}

export interface AdminRegisterRequest {
  email: string;
  password: string;
  full_name: string;
}

export interface AdminTokenResponse {
  access_token: string;
  refresh_token: string;
}

export interface AdminRegisterResponse {
  account_id: string;
  email: string;
  full_name: string;
  role: string;
}

// ─── Token helpers ─────────────────────────────────────────────────────────────

const ADMIN_ACCESS_TOKEN_KEY = 'admin_access_token';
const ADMIN_REFRESH_TOKEN_KEY = 'admin_refresh_token';
const ADMIN_ROLE_KEY = 'admin_role';

export const adminTokenStorage = {
  save: (accessToken: string, refreshToken: string, role: string) => {
    localStorage.setItem(ADMIN_ACCESS_TOKEN_KEY, accessToken);
    localStorage.setItem(ADMIN_REFRESH_TOKEN_KEY, refreshToken);
    localStorage.setItem(ADMIN_ROLE_KEY, role);
  },
  getAccessToken: () => localStorage.getItem(ADMIN_ACCESS_TOKEN_KEY),
  getRefreshToken: () => localStorage.getItem(ADMIN_REFRESH_TOKEN_KEY),
  getRole: () => localStorage.getItem(ADMIN_ROLE_KEY),
  clear: () => {
    localStorage.removeItem(ADMIN_ACCESS_TOKEN_KEY);
    localStorage.removeItem(ADMIN_REFRESH_TOKEN_KEY);
    localStorage.removeItem(ADMIN_ROLE_KEY);
  }
};

// ─── Service ───────────────────────────────────────────────────────────────────

export const adminAuthService = {
  /**
   * POST /admin/auth/login
   */
  login: async (email: string, password: string): Promise<AdminTokenResponse> => {
    const { data } = await apiClient.post<ApiResponse<AdminTokenResponse>>('/admin/auth/login', {
      email,
      password
    } satisfies AdminLoginRequest);
    const tokens = data.data;
    let role = 'HR';
    try {
      const decoded = jwtDecode<{ role: string }>(tokens.access_token);
      if (decoded.role) role = decoded.role;
    } catch {}
    adminTokenStorage.save(tokens.access_token, tokens.refresh_token, role);
    return tokens;
  },

  /**
   * POST /admin/auth/register
   */
  register: async (email: string, password: string, fullName: string): Promise<AdminRegisterResponse> => {
    const { data } = await apiClient.post<ApiResponse<AdminRegisterResponse>>('/admin/auth/register', {
      email,
      password,
      full_name: fullName
    } satisfies AdminRegisterRequest);
    return data.data;
  },

  /**
   * POST /admin/auth/refresh-token
   */
  refreshToken: async (): Promise<AdminTokenResponse> => {
    const refreshToken = adminTokenStorage.getRefreshToken();
    if (!refreshToken) throw new Error('No refresh token found');
    const { data } = await apiClient.post<ApiResponse<AdminTokenResponse>>('/admin/auth/refresh-token', {
      refreshToken
    });
    const tokens = data.data;
    let role = 'HR';
    try {
      const decoded = jwtDecode<{ role: string }>(tokens.access_token);
      if (decoded.role) role = decoded.role;
    } catch {}
    adminTokenStorage.save(tokens.access_token, tokens.refresh_token, role);
    return tokens;
  },

  /**
   * Clear local tokens (logout)
   */
  logout: () => {
    adminTokenStorage.clear();
  }
};
