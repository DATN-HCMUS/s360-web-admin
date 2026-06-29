import { lazy } from 'react';
import { Navigate } from 'react-router-dom';
import type { RouteObject } from 'react-router-dom';
import Loadable from 'components/Loadable';
import { RoleGuard } from 'shared/access-control';
import ClubManagerLayout from 'layout/ClubManagerLayout';

const MyClubs = Loadable(lazy(() => import('features/admin/clubs/pages/MyClubsPage')));
const ClubManagement = Loadable(lazy(() => import('features/admin/clubs/pages/ClubManagementPage')));
const MyClubRequests = Loadable(lazy(() => import('features/admin/clubs/pages/MyClubRequestsPage')));
const PostsReview = Loadable(lazy(() => import('features/admin/posts/pages/PostsReviewPage')));
const PostDetail = Loadable(lazy(() => import('features/admin/posts/pages/PostDetailPage')));
const Events = Loadable(lazy(() => import('features/admin/events/pages/EventsPage')));
const EventForm = Loadable(lazy(() => import('features/admin/events/pages/EventFormPage')));
const Competitions = Loadable(lazy(() => import('features/admin/competitions/pages/CompetitionsPage')));
const CompetitionForm = Loadable(lazy(() => import('features/admin/competitions/pages/CompetitionFormPage')));
const CompetitionTeams = Loadable(lazy(() => import('features/admin/competitions/pages/CompetitionTeamsPage')));
const ComingSoon = Loadable(lazy(() => import('shared/ui/components/ComingSoon')));

export const clubManagerRoutes: RouteObject = {
  path: '/club-manager',
  element: (
    <RoleGuard allowedRoles={['manager_clubs']}>
      <ClubManagerLayout />
    </RoleGuard>
  ),
  children: [
    { index: true, element: <Navigate to="/club-manager/clubs" replace /> },
    { path: 'clubs', element: <MyClubs /> },
    { path: 'clubs/:clubId', element: <ClubManagement /> },
    { path: 'my-requests', element: <MyClubRequests /> },
    { path: 'posts', element: <PostsReview /> },
    { path: 'posts/:postId', element: <PostDetail /> },
    { path: 'events', element: <Events /> },
    { path: 'events/create', element: <EventForm /> },
    { path: 'events/:eventId/edit', element: <EventForm /> },
    { path: 'competitions', element: <Competitions managedOnly /> },
    { path: 'competitions/create', element: <CompetitionForm /> },
    { path: 'competitions/:competitionId/edit', element: <CompetitionForm /> },
    { path: 'competitions/:competitionId/teams', element: <CompetitionTeams /> },
    { path: '*', element: <ComingSoon /> }
  ]
};
