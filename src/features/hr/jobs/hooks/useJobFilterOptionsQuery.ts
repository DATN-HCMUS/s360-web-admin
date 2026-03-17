import { useQuery } from '@tanstack/react-query';
import { hrJobsApi } from '../api/jobsApi';
import { hrJobKeys } from '../model/queryKeys';

export const useJobFilterOptionsQuery = () => {
  return useQuery({
    queryKey: hrJobKeys.filterOptions(),
    queryFn: () => hrJobsApi.getFilterOptions(),
    staleTime: 24 * 60 * 60 * 1000
  });
};

