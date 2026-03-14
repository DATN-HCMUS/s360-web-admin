import { lazy } from 'react';
import { RouteObject } from 'react-router-dom';

// project imports
import Loadable from 'components/Loadable';
import MinimalLayout from 'layout/MinimalLayout';
import ErrorBoundary from './ErrorBoundary';

const LoginPage = Loadable(lazy(() => import('pages/auth/Login')));
const RegisterPage = Loadable(lazy(() => import('pages/auth/AdminRegister')));
const OnboardingPage = Loadable(lazy(() => import('pages/onboarding/CompanySelect')));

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
      path: '/onboarding',
      element: <OnboardingPage />
    }
  ]
};

export default AuthenticationRoutes;
