import { lazy } from 'react';
import type { RouteObject } from 'react-router-dom';
import Loadable from 'components/Loadable';
import { RoleGuard } from 'shared/access-control';
import AdminLayout from 'layout/AdminLayout';

const AdminDashboard = Loadable(lazy(() => import('features/admin/dashboard/pages/AdminDashboardPage')));
const PermissionDemo = Loadable(lazy(() => import('features/admin/permission-demo/pages/PermissionDemoPage')));
const AdminCompanyReview = Loadable(lazy(() => import('features/admin/companies/pages/AdminCompanyReviewPage')));
const AdminCompanyProvision = Loadable(lazy(() => import('features/admin/companies/pages/AdminCompanyProvisionPage')));
const AdminJobIndustries = Loadable(lazy(() => import('features/admin/master-data/pages/AdminJobIndustriesPage')));
const SkillsAdmin = Loadable(lazy(() => import('features/admin/skills/pages/SkillsAdminPage')));
const AdminAuditLogs = Loadable(lazy(() => import('features/admin/audit-logs/pages/AdminAuditLogsPage')));
const ScholarshipDashboard = Loadable(lazy(() => import('pages/admin/scholarship/ScholarshipDashboard')));
const ScholarshipList = Loadable(lazy(() => import('pages/admin/scholarship/ScholarshipList')));
const ScholarshipDetail = Loadable(lazy(() => import('pages/admin/scholarship/ScholarshipDetail')));
const PartnerList = Loadable(lazy(() => import('pages/admin/partners/PartnerList')));
const ModJobsQueue = Loadable(lazy(() => import('features/mod/queue/pages/JobsQueuePage')));
const ModAppealsQueue = Loadable(lazy(() => import('features/mod/queue/pages/AppealsQueuePage')));
const ComingSoon = Loadable(lazy(() => import('shared/ui/components/ComingSoon')));

export const adminRoutes: RouteObject = {
  path: '/admin',
  element: (
    <RoleGuard allowedRoles={['admin']}>
      <AdminLayout />
    </RoleGuard>
  ),
  children: [
    { index: true, element: <AdminDashboard /> },
    { path: 'dashboard', element: <AdminDashboard /> },
    { path: 'permission-demo', element: <PermissionDemo /> },
    { path: 'companies/review', element: <AdminCompanyReview /> },
    { path: 'companies/provision', element: <AdminCompanyProvision /> },
    { path: 'master-data/job-industries', element: <AdminJobIndustries /> },
    { path: 'skills', element: <SkillsAdmin /> },
    { path: 'audit-logs', element: <AdminAuditLogs /> },
    { path: 'scholarships', element: <ScholarshipDashboard /> },
    { path: 'scholarships/dashboard', element: <ScholarshipDashboard /> },
    { path: 'scholarships/list', element: <ScholarshipList /> },
    { path: 'scholarships/:id', element: <ScholarshipDetail /> },
    { path: 'partners', element: <PartnerList /> },
    { path: 'moderation/jobs', element: <ModJobsQueue /> },
    { path: 'moderation/appeals', element: <ModAppealsQueue /> },
    { path: '*', element: <ComingSoon /> }
  ]
};
