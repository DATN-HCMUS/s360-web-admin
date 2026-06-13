import { lazy } from 'react';
import type { RouteObject } from 'react-router-dom';
import Loadable from 'components/Loadable';
import { RoleGuard } from 'shared/access-control';
import ManagerLayout from 'layout/ManagerLayout';

const ManagerDashboard = Loadable(lazy(() => import('features/manager/dashboard/pages/ManagerDashboardPage')));
const ManagerTeam = Loadable(lazy(() => import('features/manager/team/pages/TeamPage')));
const ManagerAnalytics = Loadable(lazy(() => import('features/manager/analytics/pages/AnalyticsPage')));
const PermissionDemo = Loadable(lazy(() => import('features/admin/permission-demo/pages/PermissionDemoPage')));
const ComingSoon = Loadable(lazy(() => import('shared/ui/components/ComingSoon')));

export const managerRoutes: RouteObject = {
  path: '/manager',
  element: (
    <RoleGuard allowedRoles={['manager']}>
      <ManagerLayout />
    </RoleGuard>
  ),
  children: [
    { index: true, element: <ManagerDashboard /> },
    { path: 'dashboard', element: <ManagerDashboard /> },
    { path: 'team', element: <ManagerTeam /> },
    { path: 'content', element: <ManagerAnalytics /> },
    { path: 'analytics', element: <ManagerAnalytics /> },
    { path: 'permission-demo', element: <PermissionDemo /> },
    { path: '*', element: <ComingSoon /> }
  ]
};
