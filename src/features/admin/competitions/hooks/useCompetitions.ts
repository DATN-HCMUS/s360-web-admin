import { useQuery } from '@tanstack/react-query';
import { adminCompetitionApi } from '../api/adminCompetitionApi';
import { adminCompetitionKeys } from '../model/queryKeys';
import type { CompetitionFilters } from '../model/types';

export const useCompetitions = (filters?: CompetitionFilters) => {
  return useQuery({
    queryKey: adminCompetitionKeys.lists(filters),
    queryFn: () => adminCompetitionApi.listCompetitions(filters),
    staleTime: 0,
    refetchOnMount: 'always'
  });
};

export const useCompetition = (competitionId: string) => {
  return useQuery({
    queryKey: adminCompetitionKeys.detail(competitionId),
    queryFn: () => adminCompetitionApi.getCompetition(competitionId),
    enabled: !!competitionId
  });
};
