import { lazy } from 'react';
import { Navigate, type RouteObject } from 'react-router-dom';
import Loadable from 'components/Loadable';
import { RoleGuard } from 'shared/access-control';
import OnboardingGuard from 'shared/access-control/components/OnboardingGuard';
import HRLayout from 'layout/HRLayout';

const HRDashboard = Loadable(lazy(() => import('features/hr/dashboard/pages/HrDashboardPage')));
const HRJobs = Loadable(lazy(() => import('features/hr/jobs/pages/JobsPage')));
const HRJobDetail = Loadable(lazy(() => import('features/hr/jobs/pages/JobDetailPage')));
const HRJobEdit = Loadable(lazy(() => import('features/hr/jobs/pages/JobEditPage')));
const HRScholarships = Loadable(lazy(() => import('features/hr/scholarships/pages/ScholarshipsPage')));
const HRScholarshipCreate = Loadable(lazy(() => import('features/hr/scholarships/pages/ScholarshipCreatePage')));
const HRScholarshipEdit = Loadable(lazy(() => import('features/hr/scholarships/pages/ScholarshipEditPage')));
const HRScholarshipDetail = Loadable(lazy(() => import('features/hr/scholarships/pages/ScholarshipDetailPage')));
const HRScholarshipApplications = Loadable(lazy(() => import('features/hr/scholarships/pages/ScholarshipApplicationsPage')));
const HREvents = Loadable(lazy(() => import('features/hr/events/pages/EventsPage')));
const HRInterviews = Loadable(lazy(() => import('features/hr/interviews/pages/InterviewsPage')));
const HRReviews = Loadable(lazy(() => import('features/hr/reviews/pages/ReviewsPage')));
const HRCompanyProfile = Loadable(lazy(() => import('features/hr/company/pages/CompanyProfilePage')));
const HRSourcing = Loadable(lazy(() => import('features/hr/sourcing/pages/HRSourcingPage')));
const HRTeam = Loadable(lazy(() => import('features/hr/team/pages/HrTeamPage')));
const HRFunnelAnalytics = Loadable(lazy(() => import('features/hr/analytics/pages/FunnelAnalyticsPage')));
const HRPerformanceAnalytics = Loadable(lazy(() => import('features/hr/analytics/pages/HrPerformancePage')));
const HRAuditLogs = Loadable(lazy(() => import('features/hr/audit/pages/HrAuditLogsPage')));
const ComingSoon = Loadable(lazy(() => import('shared/ui/components/ComingSoon')));

export const hrRoutes: RouteObject = {
  path: '/hr',
  element: (
    <RoleGuard allowedRoles={['hr']}>
      <OnboardingGuard>
        <HRLayout />
      </OnboardingGuard>
    </RoleGuard>
  ),
  children: [
    { index: true, element: <HRDashboard /> },
    { path: 'dashboard', element: <HRDashboard /> },
    { path: 'analytics/funnel', element: <HRFunnelAnalytics /> },
    { path: 'analytics/performance', element: <HRPerformanceAnalytics /> },
    { path: 'jobs', element: <HRJobs /> },
    { path: 'jobs/:id', element: <HRJobDetail /> },
    { path: 'jobs/:id/edit', element: <HRJobEdit /> },
    { path: 'scholarships', element: <HRScholarships /> },
    { path: 'scholarships/create', element: <HRScholarshipCreate /> },
    { path: 'scholarships/:id', element: <HRScholarshipDetail /> },
    { path: 'scholarships/:id/edit', element: <HRScholarshipEdit /> },
    { path: 'scholarships/:id/applications', element: <HRScholarshipApplications /> },
    { path: 'candidates', element: <Navigate to="/hr/jobs" replace /> },
    { path: 'sourcing', element: <HRSourcing /> },
    { path: 'events', element: <HREvents /> },
    { path: 'interviews', element: <HRInterviews /> },
    { path: 'reviews', element: <HRReviews /> },
    { path: 'team', element: <HRTeam /> },
    { path: 'audit-logs', element: <HRAuditLogs /> },
    { path: 'profile', element: <HRCompanyProfile /> },
    { path: 'company', element: <HRCompanyProfile /> },
    { path: '*', element: <ComingSoon /> }
  ]
};
