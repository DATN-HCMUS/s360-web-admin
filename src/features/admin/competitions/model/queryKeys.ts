import type { CompetitionFilters, TeamFilters } from './types';

export const adminCompetitionKeys = {
  all: ['admin', 'competitions'] as const,
  lists: (filters?: CompetitionFilters) => [...adminCompetitionKeys.all, 'list', filters ?? {}] as const,
  detail: (competitionId: string) => [...adminCompetitionKeys.all, 'detail', competitionId] as const,
  teams: (competitionId: string, filters?: TeamFilters) => [...adminCompetitionKeys.all, 'teams', competitionId, filters ?? {}] as const,
  teamDetail: (teamId: string) => [...adminCompetitionKeys.all, 'team', teamId] as const
};
