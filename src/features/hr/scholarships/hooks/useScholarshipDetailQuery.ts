import { useQuery } from '@tanstack/react-query';
import { hrScholarshipsApi } from '../api/scholarshipsApi';
import { hrScholarshipsKeys } from '../model/queryKeys';

export const useScholarshipDetailQuery = (id: string) => {
  return useQuery({
    queryKey: hrScholarshipsKeys.detail(id),
    queryFn: () => hrScholarshipsApi.getDetail(id),
    enabled: Boolean(id),
    staleTime: 5 * 60 * 1000
  });
};

