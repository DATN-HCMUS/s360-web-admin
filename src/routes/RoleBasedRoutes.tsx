import type { RouteObject } from 'react-router-dom';
import ErrorBoundary from './ErrorBoundary';
import { adminRoutes } from './role/adminRoutes';
import { hrRoutes } from './role/hrRoutes';
import { managerRoutes } from './role/managerRoutes';
import { modRoutes } from './role/modRoutes';
import { sharedPermissionRoute } from './role/sharedRoutes';

const RoleBasedRoutes: RouteObject = {
  path: '/',
  errorElement: <ErrorBoundary />,
  children: [adminRoutes, hrRoutes, managerRoutes, modRoutes, sharedPermissionRoute]
};

export default RoleBasedRoutes;
