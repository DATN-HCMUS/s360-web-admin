import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminCompetitionApi } from '../api/adminCompetitionApi';
import { adminCompetitionKeys } from '../model/queryKeys';
import type { TeamFilters } from '../model/types';

export const useTeams = (competitionId: string, filters?: TeamFilters) => {
  return useQuery({
    queryKey: adminCompetitionKeys.teams(competitionId, filters),
    queryFn: () => adminCompetitionApi.listTeams(competitionId, filters),
    enabled: !!competitionId
  });
};

export const useApproveTeam = (competitionId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    // Inject competitionId from closure so callers only need to pass { teamId }
    mutationFn: ({ teamId }: { teamId: string }) => adminCompetitionApi.approveTeam({ competitionId, teamId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminCompetitionKeys.teams(competitionId) });
    }
  });
};

export const useRejectTeam = (competitionId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ teamId, reason }: { teamId: string; reason?: string }) =>
      adminCompetitionApi.rejectTeam({ competitionId, teamId, reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminCompetitionKeys.teams(competitionId) });
    }
  });
};
