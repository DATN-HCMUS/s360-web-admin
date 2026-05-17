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
    mutationFn: adminCompetitionApi.approveTeam,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminCompetitionKeys.teams(competitionId) });
    }
  });
};

export const useRejectTeam = (competitionId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: adminCompetitionApi.rejectTeam,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminCompetitionKeys.teams(competitionId) });
    }
  });
};
