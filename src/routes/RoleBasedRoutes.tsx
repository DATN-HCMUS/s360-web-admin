import { lazy } from 'react';
import { Navigate, RouteObject } from 'react-router-dom';
import Loadable from 'components/Loadable';
import { RoleGuard } from 'shared/access-control';
import OnboardingGuard from 'shared/access-control/components/OnboardingGuard';
import ErrorBoundary from './ErrorBoundary';

// Role-specific Layouts
import AdminLayout from 'layout/AdminLayout';
import ClubManagerLayout from 'layout/ClubManagerLayout';
import HRLayout from 'layout/HRLayout';
import ManagerLayout from 'layout/ManagerLayout';
import ModLayout from 'layout/ModLayout';

// Admin Pages
const AdminDashboard = Loadable(lazy(() => import('features/admin/dashboard/pages/AdminDashboardPage')));
const PermissionDemo = Loadable(lazy(() => import('features/admin/permission-demo/pages/PermissionDemoPage')));
const AdminCompanyReview = Loadable(lazy(() => import('features/admin/companies/pages/AdminCompanyReviewPage')));
const AdminCompanyProvision = Loadable(lazy(() => import('features/admin/companies/pages/AdminCompanyProvisionPage')));
const AdminJobIndustries = Loadable(lazy(() => import('features/admin/master-data/pages/AdminJobIndustriesPage')));

// Club Pages
const ClubManagement = Loadable(lazy(() => import('features/admin/clubs/pages/ClubManagementPage')));
const MyClubRequests = Loadable(lazy(() => import('features/admin/clubs/pages/MyClubRequestsPage')));

// System Admin Pages
const AllClubs = Loadable(lazy(() => import('features/admin/system/pages/AllClubsPage')));
const ClubApprovals = Loadable(lazy(() => import('features/admin/system/pages/ClubApprovalsPage')));

// Post Pages
const PostsReview = Loadable(lazy(() => import('features/admin/posts/pages/PostsReviewPage')));
const PostDetail = Loadable(lazy(() => import('features/admin/posts/pages/PostDetailPage')));

// Event Pages
const Events = Loadable(lazy(() => import('features/admin/events/pages/EventsPage')));
const EventForm = Loadable(lazy(() => import('features/admin/events/pages/EventFormPage')));

// Competition Pages
const Competitions = Loadable(lazy(() => import('features/admin/competitions/pages/CompetitionsPage')));
const CompetitionForm = Loadable(lazy(() => import('features/admin/competitions/pages/CompetitionFormPage')));
const CompetitionTeams = Loadable(lazy(() => import('features/admin/competitions/pages/CompetitionTeamsPage')));

// HR Pages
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

// Manager Pages
const ManagerDashboard = Loadable(lazy(() => import('features/manager/dashboard/pages/ManagerDashboardPage')));
const ManagerTeam = Loadable(lazy(() => import('features/manager/team/pages/TeamPage')));
const ManagerAnalytics = Loadable(lazy(() => import('features/manager/analytics/pages/AnalyticsPage')));

// Mod Pages
const ModDashboard = Loadable(lazy(() => import('features/mod/dashboard/pages/ModDashboardPage')));
const ModQueue = Loadable(lazy(() => import('features/mod/queue/pages/QueuePage')));
const ModJobsQueue = Loadable(lazy(() => import('features/mod/queue/pages/JobsQueuePage')));
const ModAppealsQueue = Loadable(lazy(() => import('features/mod/queue/pages/AppealsQueuePage')));

// Fallback for unimplemented routes
const ComingSoon = Loadable(lazy(() => import('shared/ui/components/ComingSoon')));

// ==============================|| ROLE-BASED ROUTES ||============================== //

const RoleBasedRoutes: RouteObject = {
  path: '/',
  errorElement: <ErrorBoundary />,
  children: [
    // ==================== ADMIN ROUTES (AdminLayout) ====================
    {
      path: '/admin',
      element: (
        <RoleGuard allowedRoles={['admin']}>
          <AdminLayout />
        </RoleGuard>
      ),
      children: [
        {
          index: true,
          element: <AdminDashboard />
        },
        {
          path: 'dashboard',
          element: <AdminDashboard />
        },
        {
          path: 'permission-demo',
          element: <PermissionDemo />
        },
        {
          path: 'companies/review',
          element: <AdminCompanyReview />
        },
        {
          path: 'companies/provision',
          element: <AdminCompanyProvision />
        },
        {
          path: 'master-data/job-industries',
          element: <AdminJobIndustries />
        },
        {
          path: 'moderation/jobs',
          element: <ModJobsQueue />
        },
        {
          path: 'moderation/appeals',
          element: <ModAppealsQueue />
        },

        // -------- System admin routes (root admin only) --------
        {
          path: 'system/clubs',
          element: <AllClubs />
        },
        {
          path: 'system/club-approvals',
          element: <ClubApprovals />
        },
        {
          path: 'system/organizations',
          element: <ClubApprovals />
        },

        {
          path: '*',
          element: <ComingSoon />
        }
      ]
    },

    // ==================== CLUB MANAGER ROUTES (manager_clubs) ====================
    {
      path: '/club-manager',
      element: (
        <RoleGuard allowedRoles={['manager_clubs']}>
          <ClubManagerLayout />
        </RoleGuard>
      ),
      children: [
        {
          index: true,
          element: <Navigate to="/club-manager/clubs" replace />
        },
        {
          path: 'clubs',
          element: <ClubManagement />
        },
        {
          path: 'clubs/dashboard',
          element: <ClubManagement />
        },
        {
          path: 'my-requests',
          element: <MyClubRequests />
        },
        {
          path: 'posts',
          element: <PostsReview />
        },
        {
          path: 'posts/:postId',
          element: <PostDetail />
        },
        {
          path: 'events',
          element: <Events />
        },
        {
          path: 'events/create',
          element: <EventForm />
        },
        {
          path: 'events/:eventId/edit',
          element: <EventForm />
        },
        {
          path: 'competitions',
          element: <Competitions />
        },
        {
          path: 'competitions/create',
          element: <CompetitionForm />
        },
        {
          path: 'competitions/:competitionId/edit',
          element: <CompetitionForm />
        },
        {
          path: 'competitions/:competitionId/teams',
          element: <CompetitionTeams />
        },
        {
          path: '*',
          element: <ComingSoon />
        }
      ]
    },

    // ==================== HR ROUTES (HRLayout) ====================
    {
      path: '/hr',
      element: (
        <RoleGuard allowedRoles={['hr']}>
          <OnboardingGuard>
            <HRLayout />
          </OnboardingGuard>
        </RoleGuard>
      ),
      children: [
        {
          index: true,
          element: <HRDashboard />
        },
        {
          path: 'dashboard',
          element: <HRDashboard />
        },
        {
          path: 'jobs',
          element: <HRJobs />
        },
        {
          path: 'jobs/:id',
          element: <HRJobDetail />
        },
        {
          path: 'jobs/:id/edit',
          element: <HRJobEdit />
        },
        {
          path: 'scholarships',
          element: <HRScholarships />
        },
        {
          path: 'scholarships/create',
          element: <HRScholarshipCreate />
        },
        {
          path: 'scholarships/:id',
          element: <HRScholarshipDetail />
        },
        {
          path: 'scholarships/:id/edit',
          element: <HRScholarshipEdit />
        },
        {
          path: 'scholarships/:id/applications',
          element: <HRScholarshipApplications />
        },
        {
          path: 'candidates',
          element: <Navigate to="/hr/jobs" replace />
        },
        {
          path: 'sourcing',
          element: <HRSourcing />
        },
        {
          path: 'events',
          element: <HREvents />
        },
        {
          path: 'interviews',
          element: <HRInterviews />
        },
        {
          path: 'reviews',
          element: <HRReviews />
        },
        {
          path: 'team',
          element: <HRTeam />
        },
        {
          path: 'profile',
          element: <HRCompanyProfile />
        },
        {
          path: 'company',
          element: <HRCompanyProfile />
        },
        {
          path: '*',
          element: <ComingSoon />
        }
      ]
    },

    // ==================== MANAGER ROUTES (ManagerLayout) ====================
    {
      path: '/manager',
      element: (
        <RoleGuard allowedRoles={['manager']}>
          <ManagerLayout />
        </RoleGuard>
      ),
      children: [
        {
          index: true,
          element: <ManagerDashboard />
        },
        {
          path: 'dashboard',
          element: <ManagerDashboard />
        },
        {
          path: 'team',
          element: <ManagerTeam />
        },
        {
          path: 'content',
          element: <ManagerAnalytics /> // Reuse analytics or create separate page
        },
        {
          path: 'analytics',
          element: <ManagerAnalytics />
        },
        {
          path: 'permission-demo',
          element: <PermissionDemo />
        },
        {
          path: '*',
          element: <ComingSoon />
        }
      ]
    },

    // ==================== MODERATOR ROUTES (ModLayout) ====================
    {
      path: '/mod',
      element: (
        <RoleGuard allowedRoles={['mod']}>
          <ModLayout />
        </RoleGuard>
      ),
      children: [
        {
          index: true,
          element: <ModDashboard />
        },
        {
          path: 'dashboard',
          element: <ModDashboard />
        },
        {
          path: 'jobs',
          element: <ModJobsQueue />
        },
        {
          path: 'appeals',
          element: <ModAppealsQueue />
        },
        {
          path: 'posts', // The "Queue" of posts
          element: <ModQueue />
        },
        {
          path: 'comments',
          element: <ModDashboard /> // Fallback
        },
        {
          path: 'reports',
          element: <ModQueue /> // Reuse Queue for reports
        },
        {
          path: 'permission-demo',
          element: <PermissionDemo />
        },
        {
          path: '*',
          element: <ComingSoon />
        }
      ]
    },

    // ==================== SHARED ROUTES (Multiple Roles) ====================
    {
      path: '/permission-demo',
      element: (
        <RoleGuard allowedRoles={['admin', 'manager', 'mod']}>
          <PermissionDemo />
        </RoleGuard>
      )
    }
  ]
};

export default RoleBasedRoutes;
