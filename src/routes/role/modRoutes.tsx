import { lazy } from 'react';
import type { RouteObject } from 'react-router-dom';
import Loadable from 'components/Loadable';
import { RoleGuard } from 'shared/access-control';
import ModLayout from 'layout/ModLayout';

const ModDashboard = Loadable(lazy(() => import('features/mod/dashboard/pages/ModDashboardPage')));
const ModQueue = Loadable(lazy(() => import('features/mod/queue/pages/QueuePage')));
const ModJobsQueue = Loadable(lazy(() => import('features/mod/queue/pages/JobsQueuePage')));
const ModAppealsQueue = Loadable(lazy(() => import('features/mod/queue/pages/AppealsQueuePage')));
const PermissionDemo = Loadable(lazy(() => import('features/admin/permission-demo/pages/PermissionDemoPage')));
const ComingSoon = Loadable(lazy(() => import('shared/ui/components/ComingSoon')));

export const modRoutes: RouteObject = {
  path: '/mod',
  element: (
    <RoleGuard allowedRoles={['mod']}>
      <ModLayout />
    </RoleGuard>
  ),
  children: [
    { index: true, element: <ModDashboard /> },
    { path: 'dashboard', element: <ModDashboard /> },
    { path: 'jobs', element: <ModJobsQueue /> },
    { path: 'appeals', element: <ModAppealsQueue /> },
    { path: 'posts', element: <ModQueue /> },
    { path: 'comments', element: <ModDashboard /> },
    { path: 'reports', element: <ModQueue /> },
    { path: 'permission-demo', element: <PermissionDemo /> },
    { path: '*', element: <ComingSoon /> }
  ]
};
