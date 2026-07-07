import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { store } from 'app/store/store';
import { env } from 'config/env';
import { showNotification } from 'utils/notification';

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: env.VITE_API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    const state = store.getState();
    const token = state.adminAuth?.accessToken;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error: AxiosError) => {
    const requestUrl = error.config?.url ?? '';
    const isAuthEndpoint =
      requestUrl.includes('/auth/login') ||
      requestUrl.includes('/auth/register') ||
      requestUrl.includes('/auth/accept-invite') ||
      requestUrl.includes('/admin/auth/login') ||
      requestUrl.includes('/admin/auth/register') ||
      requestUrl.includes('/admin/auth/accept-invite');
    if (error.response?.status === 401 && !isAuthEndpoint) {
      localStorage.removeItem('admin_access_token');
      localStorage.removeItem('admin_refresh_token');
      localStorage.removeItem('admin_role');

      window.location.href = '/auth/login';
    }

    if (error.response?.status === 403) {
      showNotification('Bạn không có quyền thực hiện thao tác này.', 'error');
    }

    if (error.response && error.response.status >= 500) {
      showNotification('Lỗi máy chủ. Vui lòng thử lại sau.', 'error');
    }

    return Promise.reject(error);
  }
);

export default apiClient;

// Generic API request function
export async function apiRequest<T>(config: AxiosRequestConfig): Promise<T> {
  const response = await apiClient.request<T>(config);
  return response.data;
}
