import type { RouteObject } from 'react-router-dom';
import ErrorBoundary from './ErrorBoundary';
import { adminRoutes } from './role/adminRoutes';
import { hrRoutes } from './role/hrRoutes';
import { managerRoutes } from './role/managerRoutes';
import { modRoutes } from './role/modRoutes';
import { sharedPermissionRoute } from './role/sharedRoutes';
import { sponsorRoutes } from './role/sponsorRoutes';
import { clubManagerRoutes } from './role/clubManagerRoutes';

const RoleBasedRoutes: RouteObject = {
  path: '/',
  errorElement: <ErrorBoundary />,
  children: [adminRoutes, hrRoutes, sponsorRoutes, managerRoutes, modRoutes, clubManagerRoutes, sharedPermissionRoute]
};

export default RoleBasedRoutes;
