import { createBrowserRouter, Navigate } from 'react-router-dom';
import { useAppSelector } from 'app/store/hooks';
import { getRoleDashboardRoute } from 'shared/access-control/rbac/routeAccess';

// routes
import AuthenticationRoutes from './AuthenticationRoutes';
import RoleBasedRoutes from './RoleBasedRoutes';
import ErrorBoundary from './ErrorBoundary';

function RootRedirect() {
  const { isAuthenticated, role } = useAppSelector((state) => state.adminAuth);
  if (isAuthenticated && role) {
    return <Navigate to={getRoleDashboardRoute(role)} replace />;
  }
  return <Navigate to="/auth/login" replace />;
}

// ==============================|| ROUTING RENDER ||============================== //

const router = createBrowserRouter(
  [
    {
      path: '/',
      element: <RootRedirect />,
      errorElement: <ErrorBoundary />
    },
    AuthenticationRoutes,
    RoleBasedRoutes
  ],
  {
    basename: import.meta.env.VITE_APP_BASE_NAME
  }
);

export default router;
