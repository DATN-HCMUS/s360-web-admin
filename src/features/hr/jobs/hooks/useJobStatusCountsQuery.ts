import { useQuery } from '@tanstack/react-query';
import { hrJobsApi } from '../api/jobsApi';
import { hrJobKeys } from '../model/queryKeys';

export const useJobStatusCountsQuery = () => {
  return useQuery({
    queryKey: hrJobKeys.statusCounts(),
    queryFn: () => hrJobsApi.getStatusCounts()
  });
};

