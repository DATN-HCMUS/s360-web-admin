import { useQuery } from '@tanstack/react-query';
import { hrScholarshipsApi } from '../api/scholarshipsApi';
import { hrScholarshipsKeys } from '../model/queryKeys';

export const useScholarshipApplicationDetailQuery = (scholarshipId: string, applicationId: string) => {
  return useQuery({
    queryKey: hrScholarshipsKeys.applicationDetail(scholarshipId, applicationId),
    queryFn: () => hrScholarshipsApi.getApplicationDetail(scholarshipId, applicationId),
    enabled: Boolean(scholarshipId && applicationId),
    staleTime: 60 * 1000
  });
};
