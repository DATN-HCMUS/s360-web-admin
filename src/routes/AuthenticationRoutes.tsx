import { lazy } from 'react';
import { Navigate, RouteObject } from 'react-router-dom';

// project imports
import Loadable from 'components/Loadable';
import MinimalLayout from 'layout/MinimalLayout';
import ErrorBoundary from './ErrorBoundary';

const LoginPage = Loadable(lazy(() => import('features/auth/login/pages/LoginPage')));
const RegisterPage = Loadable(lazy(() => import('features/auth/register/pages/RegisterPage')));
const AcceptInvitePage = Loadable(lazy(() => import('features/auth/accept-invite')));
const OnboardingPage = Loadable(lazy(() => import('features/hr/onboarding/pages/OnboardingPage')));

// ==============================|| AUTHENTICATION ROUTING ||============================== //

const AuthenticationRoutes: RouteObject = {
  path: '/',
  element: <MinimalLayout />,
  errorElement: <ErrorBoundary />,
  children: [
    {
      path: '/auth/login',
      element: <LoginPage />
    },
    {
      path: '/hr/auth/register',
      element: <RegisterPage />
    },
    {
      path: '/hr/auth/accept-invite',
      element: <AcceptInvitePage />
    },
    {
      path: '/hr/auth/login',
      element: <Navigate to="/auth/login" replace />
    },
    {
      path: '/auth/register',
      element: <Navigate to="/hr/auth/register" replace />
    },
    {
      path: '/auth/accept-invite',
      element: <Navigate to="/hr/auth/accept-invite" replace />
    },
    {
      path: '/hr/onboarding',
      element: <OnboardingPage />
    }
  ]
};

export default AuthenticationRoutes;
