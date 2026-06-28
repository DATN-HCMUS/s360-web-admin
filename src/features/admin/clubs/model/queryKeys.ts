import type { MemberRequestFilters } from './types';

export const adminClubKeys = {
  all: ['admin', 'clubs'] as const,
  lists: () => [...adminClubKeys.all, 'list'] as const,
  managedClubs: ['admin', 'clubs', 'managed'] as const,
  detail: (clubId: string) => [...adminClubKeys.all, 'detail', clubId] as const,
  dashboard: (clubId: string) => [...adminClubKeys.all, 'dashboard', clubId] as const,
  settings: (clubId: string) => [...adminClubKeys.all, 'settings', clubId] as const,
  formQuestions: (clubId: string) => [...adminClubKeys.all, 'form-questions', clubId] as const,
  requests: (clubId: string, filters?: MemberRequestFilters) => [...adminClubKeys.all, 'requests', clubId, filters ?? {}] as const,
  requestDetail: (requestId: string) => [...adminClubKeys.all, 'request', requestId] as const,
  members: (clubId: string) => [...adminClubKeys.all, 'members', clubId] as const
};

// Re-export as clubQueryKeys alias for convenience
export const clubQueryKeys = adminClubKeys;
