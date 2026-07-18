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
const AdminSchools = Loadable(lazy(() => import('features/admin/schools/pages/AdminSchoolsPage')));
const AdminSchoolSubjects = Loadable(lazy(() => import('features/admin/schools/pages/AdminSchoolSubjectsPage')));
const SkillsAdmin = Loadable(lazy(() => import('features/admin/skills/pages/SkillsAdminPage')));
const AdminAuditLogs = Loadable(lazy(() => import('features/admin/audit-logs/pages/AdminAuditLogsPage')));
const AdminChatReports = Loadable(lazy(() => import('features/admin/chat-reports/pages/AdminChatReportsPage')));
const ModJobsQueue = Loadable(lazy(() => import('features/mod/queue/pages/JobsQueuePage')));
const ModAppealsQueue = Loadable(lazy(() => import('features/mod/queue/pages/AppealsQueuePage')));
const AllClubs = Loadable(lazy(() => import('features/admin/system/pages/AllClubsPage')));
const AdminClubDetail = Loadable(lazy(() => import('features/admin/system/pages/AdminClubDetailPage')));
const ClubApprovals = Loadable(lazy(() => import('features/admin/system/pages/ClubApprovalsPage')));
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
    { path: 'schools', element: <AdminSchools /> },
    { path: 'schools/:schoolId', element: <AdminSchoolSubjects /> },
    { path: 'skills', element: <SkillsAdmin /> },
    { path: 'audit-logs', element: <AdminAuditLogs /> },
    { path: 'chat-reports', element: <AdminChatReports /> },
    { path: 'moderation/jobs', element: <ModJobsQueue /> },
    { path: 'moderation/appeals', element: <ModAppealsQueue /> },
    { path: 'system/clubs', element: <AllClubs /> },
    { path: 'system/clubs/:clubId', element: <AdminClubDetail /> },
    { path: 'system/club-approvals', element: <ClubApprovals /> },
    { path: 'system/organizations', element: <ClubApprovals /> },
    { path: '*', element: <ComingSoon /> }
  ]
};