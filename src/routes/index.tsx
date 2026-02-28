import { createBrowserRouter, Navigate } from 'react-router-dom';

// routes
import AuthenticationRoutes from './AuthenticationRoutes';
import RoleBasedRoutes from './RoleBasedRoutes';
import ErrorBoundary from './ErrorBoundary';

// ==============================|| ROUTING RENDER ||============================== //

const router = createBrowserRouter(
  [
    {
      path: '/',
      element: <Navigate to="/auth/login" replace />,
      errorElement: <ErrorBoundary />,
    },
    AuthenticationRoutes,
    RoleBasedRoutes,
  ],
  {
    basename: import.meta.env.VITE_APP_BASE_NAME,
  }
);

export default router;
