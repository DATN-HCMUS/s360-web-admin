import apiClient from './api';
import type { User, ApiResponse } from 'types';
import { LoginInput } from 'validations';
import { mockLogin, mockGetCurrentUser, mockLogout } from './mockAuth';

// Toggle này để dễ dàng chuyển từ mock sang real API
const USE_MOCK = true; // Set false khi có API thật

export const authService = {
  // Login
  login: async (credentials: LoginInput): Promise<{ user: User; token: string }> => {
    if (USE_MOCK) {
      return mockLogin(credentials.email, credentials.password);
    }
    const { data } = await apiClient.post<ApiResponse<{ user: User; token: string }>>('/auth/login', credentials);
    return data.data;
  },

  // Register
  register: async (userData: { name: string; email: string; password: string }): Promise<{ user: User; token: string }> => {
    if (USE_MOCK) {
      throw new Error('Mock register not implemented yet');
    }
    const { data } = await apiClient.post<ApiResponse<{ user: User; token: string }>>('/auth/register', userData);
    return data.data;
  },

  // Get current user
  getCurrentUser: async (): Promise<User> => {
    if (USE_MOCK) {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No token found');
      return mockGetCurrentUser(token);
    }
    const { data } = await apiClient.get<ApiResponse<User>>('/auth/me');
    return data.data;
  },

  // Refresh token
  refreshToken: async (): Promise<{ token: string }> => {
    if (USE_MOCK) {
      throw new Error('Mock refresh not implemented yet');
    }
    const { data } = await apiClient.post<ApiResponse<{ token: string }>>('/auth/refresh');
    return data.data;
  },

  // Logout
  logout: async (): Promise<void> => {
    if (USE_MOCK) {
      return mockLogout();
    }
    await apiClient.post('/auth/logout');
  },
};
