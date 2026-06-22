import { jwtDecode } from 'jwt-decode';
import apiClient from 'shared/api/client';
import type { ApiResponse } from 'shared/types/common';
import type { AcceptInviteRequest, AuthLoginRequest, AuthRegisterRequest, AuthRegisterResponse, AuthTokenResponse } from '../model/types';
import { AUTH_ACCESS_TOKEN_KEY, AUTH_REFRESH_TOKEN_KEY, AUTH_ROLE_KEY } from '../model/types';
import { devLogin, resolveDevRoleFromEmail } from './devAuth';

const USE_MOCK_AUTH = import.meta.env.VITE_USE_MOCK_AUTH === 'true';

export const authTokenStorage = {
  save: (accessToken: string, refreshToken: string, role: string) => {
    localStorage.setItem(AUTH_ACCESS_TOKEN_KEY, accessToken);
    localStorage.setItem(AUTH_REFRESH_TOKEN_KEY, refreshToken);
    localStorage.setItem(AUTH_ROLE_KEY, role);
  },
  getAccessToken: () => localStorage.getItem(AUTH_ACCESS_TOKEN_KEY),
  getRefreshToken: () => localStorage.getItem(AUTH_REFRESH_TOKEN_KEY),
  getRole: () => localStorage.getItem(AUTH_ROLE_KEY),
  clear: () => {
    localStorage.removeItem(AUTH_ACCESS_TOKEN_KEY);
    localStorage.removeItem(AUTH_REFRESH_TOKEN_KEY);
    localStorage.removeItem(AUTH_ROLE_KEY);
  }
};

const resolveRole = (accessToken: string): string => {
  let role = 'HR';
  try {
    const decoded = jwtDecode<{ role: string }>(accessToken);
    if (decoded.role) role = decoded.role;
  } catch {
    // no-op: keep default role fallback
  }
  return role;
};

export const authApi = {
  login: async (email: string, password: string): Promise<AuthTokenResponse> => {
    if (USE_MOCK_AUTH) {
      const tokens = await devLogin(email, password);
      const role = resolveDevRoleFromEmail(email);
      authTokenStorage.save(tokens.access_token, tokens.refresh_token, role);
      return tokens;
    }

    const { data } = await apiClient.post<ApiResponse<AuthTokenResponse>>('/admin/auth/login', {
      email,
      password
    } satisfies AuthLoginRequest);

    const tokens = data.data;
    const role = resolveRole(tokens.access_token);

    authTokenStorage.save(tokens.access_token, tokens.refresh_token, role);
    return tokens;
  },

  register: async (email: string, password: string, fullName: string): Promise<AuthRegisterResponse> => {
    const { data } = await apiClient.post<ApiResponse<AuthRegisterResponse>>('/admin/auth/register', {
      email,
      password,
      full_name: fullName
    } satisfies AuthRegisterRequest);

    return data.data;
  },

  refreshToken: async (): Promise<AuthTokenResponse> => {
    const refreshToken = authTokenStorage.getRefreshToken();
    if (!refreshToken) throw new Error('No refresh token found');

    const { data } = await apiClient.post<ApiResponse<AuthTokenResponse>>('/admin/auth/refresh-token', {
      refreshToken
    });

    const tokens = data.data;
    const role = resolveRole(tokens.access_token);

    authTokenStorage.save(tokens.access_token, tokens.refresh_token, role);
    return tokens;
  },

  acceptInvite: async (token: string, password: string): Promise<AuthTokenResponse> => {
    const { data } = await apiClient.post<ApiResponse<AuthTokenResponse>>('/admin/auth/accept-invite', {
      token,
      password
    } satisfies AcceptInviteRequest);

    const tokens = data.data;
    const role = resolveRole(tokens.access_token);
    authTokenStorage.save(tokens.access_token, tokens.refresh_token, role);
    return tokens;
  },

  changePassword: async (currentPassword: string, newPassword: string): Promise<void> => {
    await apiClient.patch('/admin/auth/change-password', {
      currentPassword,
      newPassword
    });
  },

  logout: () => {
    authTokenStorage.clear();
  }
};
