import { lazy } from 'react';
import type { RouteObject } from 'react-router-dom';
import Loadable from 'components/Loadable';
import { RoleGuard } from 'shared/access-control';

const PermissionDemo = Loadable(lazy(() => import('features/admin/permission-demo/pages/PermissionDemoPage')));

export const sharedPermissionRoute: RouteObject = {
  path: '/permission-demo',
  element: (
    <RoleGuard allowedRoles={['admin', 'manager', 'mod']}>
      <PermissionDemo />
    </RoleGuard>
  )
};
