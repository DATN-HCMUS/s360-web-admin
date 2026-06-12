import { lazy } from 'react';
import { Navigate, type RouteObject } from 'react-router-dom';
import Loadable from 'components/Loadable';
import SponsorLayout from 'layout/SponsorLayout';
import { RoleGuard } from 'shared/access-control';
import ComingSoon from 'shared/ui/components/ComingSoon';

const SponsorDashboard = Loadable(lazy(() => import('pages/sponsor/Dashboard')));
const CreateScholarship = Loadable(lazy(() => import('pages/sponsor/CreateScholarship')));
const MyScholarships = Loadable(lazy(() => import('pages/sponsor/MyScholarships')));
const ScholarshipDetail = Loadable(lazy(() => import('pages/admin/scholarship/ScholarshipDetail')));
const ApplicationsReview = Loadable(lazy(() => import('pages/sponsor/ApplicationsReview')));
const ApplicationDetail = Loadable(lazy(() => import('pages/sponsor/ApplicationDetail')));
const SponsorFraudDetection = Loadable(lazy(() => import('pages/sponsor/FraudDetection')));

export const sponsorRoutes: RouteObject = {
  path: '/sponsor',
  element: (
    <RoleGuard allowedRoles={['sponsor']}>
      <SponsorLayout />
    </RoleGuard>
  ),
  children: [
    { index: true, element: <Navigate to="dashboard" replace /> },
    { path: 'dashboard', element: <SponsorDashboard /> },
    { path: 'create', element: <CreateScholarship /> },
    { path: 'scholarships', element: <MyScholarships /> },
    { path: 'scholarships/:id', element: <ScholarshipDetail /> },
    { path: 'scholarships/:id/edit', element: <CreateScholarship /> },
    { path: 'applications', element: <ApplicationsReview /> },
    { path: 'applications/:id', element: <ApplicationDetail /> },
    { path: 'fraud-detection', element: <SponsorFraudDetection /> },
    { path: '*', element: <ComingSoon /> }
  ]
};
