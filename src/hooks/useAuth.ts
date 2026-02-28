import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from 'redux/hooks';
import { setCredentials, logout as logoutAction } from 'redux/slices/authSlice';
import { authService } from 'services/authService';
import { notifySuccess, notifyError } from 'utils/notification';
import { getRoutePrefix } from 'config/roles';
import type { LoginInput } from 'validations';

export const useAuth = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const loginMutation = useMutation({
    mutationFn: (credentials: LoginInput) => authService.login(credentials),
    onSuccess: (data) => {
      dispatch(setCredentials(data));
      notifySuccess(`Welcome back, ${data.user.name}!`);
      
      // Redirect to role-based dashboard
      const redirectPath = getRoutePrefix(data.user.role);
      navigate(redirectPath);
    },
    onError: (error: any) => {
      notifyError(error.message || 'Login failed');
    },
  });

  const registerMutation = useMutation({
    mutationFn: (userData: { name: string; email: string; password: string }) => authService.register(userData),
    onSuccess: (data) => {
      dispatch(setCredentials(data));
      notifySuccess('Registration successful!');
      navigate('/');
    },
    onError: (error: any) => {
      notifyError(error.response?.data?.message || 'Registration failed');
    },
  });

  const logout = async () => {
    try {
      await authService.logout();
      dispatch(logoutAction());
      notifySuccess('Logged out successfully');
      navigate('/auth/login');
    } catch (error) {
      notifyError('Logout failed');
    }
  };

  return {
    login: loginMutation.mutate,
    register: registerMutation.mutate,
    logout,
    isLoginLoading: loginMutation.isPending,
    isRegisterLoading: registerMutation.isPending,
  };
};
