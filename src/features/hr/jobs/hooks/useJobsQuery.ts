import { useQuery } from '@tanstack/react-query';
import { hrJobsApi } from '../api/jobsApi';
import { hrJobKeys } from '../model/queryKeys';
import type { HrJobFilterParams } from '../model/types';

export const useJobsQuery = (params: HrJobFilterParams) => {
  return useQuery({
    queryKey: hrJobKeys.list(params),
    queryFn: () => hrJobsApi.getList(params)
  });
};

