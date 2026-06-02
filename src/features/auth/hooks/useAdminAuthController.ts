import { useMutation } from '@tanstack/react-query';
import i18n from 'i18n';
import { jwtDecode } from 'jwt-decode';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from 'app/store/hooks';
import { logoutAdmin, setAdminCredentials } from 'app/store/slices/adminAuthSlice';
import { store } from 'app/store/store';
import { queryClient } from 'shared/api/queryClient';
import { parseApiError } from 'shared/api/error';
import { getRoleDashboardRoute } from 'shared/access-control/rbac/routeAccess';
import { notifyError, notifySuccess } from 'utils/notification';
import type { LoginInput, RegisterInput } from '../index';
import { authApi } from '../api/authApi';
import { onboardingKeys } from 'features/hr/onboarding';
import { companyKeys } from 'features/hr/company';

const extractErrorMessage = (error: unknown, fallback: string): string => parseApiError(error, fallback).message;

export const getDashboardRoute = (role: string) => getRoleDashboardRoute(role);

export const useAdminAuthController = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const loginMutation = useMutation({
    mutationFn: (credentials: LoginInput) => authApi.login(credentials.email, credentials.password),
    onSuccess: (data) => {
      // Clear user-scoped caches first to avoid showing stale company data
      // when switching between accounts in the same browser session.
      queryClient.removeQueries({ queryKey: onboardingKeys.status() });
      queryClient.removeQueries({ queryKey: onboardingKeys.reviewHistory() });
      queryClient.removeQueries({ queryKey: companyKeys.myCompany() });

      const decoded = jwtDecode<{ role: string }>(data.access_token);
      const role = decoded.role || 'HR';

      dispatch(
        setAdminCredentials({
          accessToken: data.access_token,
          refreshToken: data.refresh_token,
          role
        })
      );
      notifySuccess(i18n.t('auth.notify.loginSuccess'));
      navigate(getDashboardRoute(role));
    },
    onError: (error: unknown) => {
      notifyError(extractErrorMessage(error, i18n.t('auth.notify.loginError')));
    }
  });

  const registerMutation = useMutation({
    mutationFn: (input: RegisterInput) => authApi.register(input.email, input.password, input.fullName),
    onSuccess: () => {
      notifySuccess(i18n.t('auth.notify.registerSuccess'));
      navigate('/auth/login');
    },
    onError: (error: unknown) => {
      notifyError(extractErrorMessage(error, i18n.t('auth.notify.registerError')));
    }
  });

  const logout = () => {
    authApi.logout();
    dispatch(logoutAdmin());
    queryClient.removeQueries({ queryKey: onboardingKeys.status() });
    queryClient.removeQueries({ queryKey: onboardingKeys.reviewHistory() });
    queryClient.removeQueries({ queryKey: companyKeys.myCompany() });
    notifySuccess(i18n.t('auth.notify.logoutSuccess'));
    navigate('/auth/login');
  };

  const loginErrorMessage = loginMutation.isError ? extractErrorMessage(loginMutation.error, i18n.t('auth.notify.loginError')) : null;

  const registerErrorMessage = registerMutation.isError
    ? extractErrorMessage(registerMutation.error, i18n.t('auth.notify.registerError'))
    : null;

  return {
    adminLogin: loginMutation.mutate,
    adminRegister: registerMutation.mutate,
    adminLogout: logout,
    isLoginLoading: loginMutation.isPending,
    isLoginError: loginMutation.isError,
    loginErrorMessage,
    resetLoginError: loginMutation.reset,
    isRegisterLoading: registerMutation.isPending,
    isRegisterError: registerMutation.isError,
    registerErrorMessage,
    resetRegisterError: registerMutation.reset,
    role: store.getState().adminAuth.role
  };
};
