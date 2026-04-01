import { lazy } from 'react';
import { RouteObject } from 'react-router-dom';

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
      path: '/auth/register',
      element: <RegisterPage />
    },
    {
      path: '/auth/accept-invite',
      element: <AcceptInvitePage />
    },
    {
      path: '/onboarding',
      element: <OnboardingPage />
    }
  ]
};

export default AuthenticationRoutes;
