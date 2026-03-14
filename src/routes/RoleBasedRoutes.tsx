import { lazy } from 'react';
import { RouteObject } from 'react-router-dom';
import Loadable from 'components/Loadable';
import { WithRole } from 'hoc';
import ErrorBoundary from './ErrorBoundary';

// Role-specific Layouts
import AdminLayout from 'layout/AdminLayout';
import HRLayout from 'layout/HRLayout';
import ManagerLayout from 'layout/ManagerLayout';
import ModLayout from 'layout/ModLayout';

// Admin Pages
const AdminDashboard = Loadable(lazy(() => import('pages/admin/Dashboard')));
const PermissionDemo = Loadable(lazy(() => import('pages/admin/PermissionDemo')));

// HR Pages
const HRDashboard = Loadable(lazy(() => import('pages/hr/Dashboard')));
const HRJobs = Loadable(lazy(() => import('pages/hr/Jobs')));
const HRJobDetail = Loadable(lazy(() => import('pages/hr/JobDetail')));
const HRScholarships = Loadable(lazy(() => import('pages/hr/Scholarships')));
const HRScholarshipCreate = Loadable(lazy(() => import('pages/hr/ScholarshipCreate')));
const HRScholarshipEdit = Loadable(lazy(() => import('pages/hr/ScholarshipEdit')));
const HRScholarshipDetail = Loadable(lazy(() => import('pages/hr/ScholarshipDetail')));
const HRScholarshipApplications = Loadable(lazy(() => import('pages/hr/ScholarshipApplications')));
const HRCandidates = Loadable(lazy(() => import('pages/hr/Candidates')));
const HREvents = Loadable(lazy(() => import('pages/hr/Events')));
const HRInterviews = Loadable(lazy(() => import('pages/hr/Interviews')));
const HRReviews = Loadable(lazy(() => import('pages/hr/Reviews')));
const HRCompanyProfile = Loadable(lazy(() => import('pages/hr/CompanyProfile')));
const HRTestAccess = Loadable(lazy(() => import('pages/hr/TestAccess')));

// Manager Pages
const ManagerDashboard = Loadable(lazy(() => import('pages/manager/Dashboard')));
const ManagerTeam = Loadable(lazy(() => import('pages/manager/Team')));
const ManagerAnalytics = Loadable(lazy(() => import('pages/manager/Analytics')));

// Mod Pages
const ModDashboard = Loadable(lazy(() => import('pages/mod/Dashboard')));
const ModQueue = Loadable(lazy(() => import('pages/mod/Queue')));

// Fallback for unimplemented routes
const ComingSoon = Loadable(lazy(() => import('pages/ComingSoon')));

// ==============================|| ROLE-BASED ROUTES ||============================== //

const RoleBasedRoutes: RouteObject = {
  path: '/',
  errorElement: <ErrorBoundary />,
  children: [
    // ==================== ADMIN ROUTES (AdminLayout) ====================
    {
      path: '/admin',
      element: (
        <WithRole allowedRoles={['admin']}>
          <AdminLayout />
        </WithRole>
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
          path: '*',
          element: <ComingSoon />
        }
      ]
    },

    // ==================== HR ROUTES (HRLayout) ====================
    {
      path: '/hr',
      element: (
        <WithRole allowedRoles={['hr']}>
          <HRLayout />
        </WithRole>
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
          element: <HRCandidates />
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
          path: 'profile',
          element: <HRCompanyProfile />
        },
        {
          path: 'company',
          element: <HRCompanyProfile />
        },
        {
          path: 'test-access',
          element: <HRTestAccess />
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
        <WithRole allowedRoles={['manager']}>
          <ManagerLayout />
        </WithRole>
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
        <WithRole allowedRoles={['mod']}>
          <ModLayout />
        </WithRole>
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
        <WithRole allowedRoles={['admin', 'manager', 'mod']}>
          <PermissionDemo />
        </WithRole>
      )
    }
  ]
};

export default RoleBasedRoutes;
