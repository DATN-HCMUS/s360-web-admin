import { useQuery } from '@tanstack/react-query';
import { hrScholarshipsApi } from '../api/scholarshipsApi';
import { hrScholarshipsKeys } from '../model/queryKeys';
import type { HrScholarshipApplicationsParams } from '../model/types';

export const useScholarshipApplicationsQuery = (id: string, params: HrScholarshipApplicationsParams = {}) => {
  return useQuery({
    queryKey: hrScholarshipsKeys.applicationsByScholarship(id, params),
    queryFn: () => hrScholarshipsApi.getApplications(id, params),
    enabled: Boolean(id),
    staleTime: 60 * 1000
  });
};

