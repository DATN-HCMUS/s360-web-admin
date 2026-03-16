import { useQuery } from '@tanstack/react-query';
import { hrJobsApi } from '../api/jobsApi';
import { hrJobKeys } from '../model/queryKeys';

export const useJobDetailQuery = (id: string) => {
  return useQuery({
    queryKey: hrJobKeys.detail(id),
    queryFn: () => hrJobsApi.getDetail(id),
    enabled: Boolean(id)
  });
};

