import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from 'redux/hooks';
import { setAdminCredentials, logoutAdmin } from 'redux/slices/adminAuthSlice';
import { adminAuthService } from 'services/adminAuthService';
import { notifySuccess, notifyError } from 'utils/notification';
import type { AdminLoginInput, AdminRegisterInput } from 'validations';
import i18n from 'i18n';
import { jwtDecode } from 'jwt-decode';
import type { AxiosError } from 'axios';
import { store } from 'redux/store';
import { queryClient } from 'services/queryClient';
import { onboardingKeys } from 'services/onboardingService';

type ApiError = AxiosError<{ message?: string }>;

const extractErrorMessage = (error: unknown, fallback: string): string => {
  const axiosErr = error as ApiError;
  return axiosErr?.response?.data?.message ?? axiosErr?.message ?? fallback;
};

// ─── Role → route mapping (matches backend DEFAULT_ROLE = 'HR') ───────────────

const ROLE_ROUTE_MAP: Record<string, string> = {
  HR: '/hr/test-access',
  MANAGER: '/manager',
  ADMIN: '/admin',
  MOD: '/mod'
};

export const getDashboardRoute = (role: string) => ROLE_ROUTE_MAP[role.toUpperCase()] ?? '/hr';

// ──────────────────────────────────────────────────────────────────────────────

export const useAdminAuth = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  // ── Login ──────────────────────────────────────────────────────────────────

  const loginMutation = useMutation({
    mutationFn: (credentials: AdminLoginInput) => adminAuthService.login(credentials.email, credentials.password),
    onSuccess: (data) => {
      const decoded = jwtDecode<{ role: string }>(data.access_token);
      const role = decoded.role || 'HR';

      dispatch(
        setAdminCredentials({
          accessToken: data.access_token,
          refreshToken: data.refresh_token,
          role: role
        })
      );
      notifySuccess(i18n.t('auth.notify.loginSuccess'));

      // Always navigate to the role dashboard.
      // HRLayout has an onboarding guard that will redirect unlinked HR users to /onboarding.
      navigate(getDashboardRoute(role));
    },
    onError: (error: unknown) => {
      notifyError(extractErrorMessage(error, i18n.t('auth.notify.loginError')));
    }
  });

  // ── Register ───────────────────────────────────────────────────────────────

  const registerMutation = useMutation({
    mutationFn: (input: AdminRegisterInput) => adminAuthService.register(input.email, input.password, input.fullName),
    onSuccess: () => {
      notifySuccess(i18n.t('auth.notify.registerSuccess'));
      navigate('/auth/login');
    },
    onError: (error: unknown) => {
      notifyError(extractErrorMessage(error, i18n.t('auth.notify.registerError')));
    }
  });

  // ── Logout ─────────────────────────────────────────────────────────────────

  const logout = () => {
    adminAuthService.logout();
    dispatch(logoutAdmin());
    // Clear cached onboarding status so a re-login always fetches fresh data
    queryClient.removeQueries({ queryKey: onboardingKeys.status() });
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
    isRegisterLoading: registerMutation.isPending,
    isRegisterError: registerMutation.isError,
    registerErrorMessage,
    role: store.getState().adminAuth.role
  };
};
