import { useQuery } from '@tanstack/react-query';
import { hrScholarshipsApi } from '../api/scholarshipsApi';
import { hrScholarshipsKeys } from '../model/queryKeys';

interface UseScholarshipDetailQueryOptions {
  enabled?: boolean;
}

export const useScholarshipDetailQuery = (id: string, options: UseScholarshipDetailQueryOptions = {}) => {
  const { enabled = true } = options;

  return useQuery({
    queryKey: hrScholarshipsKeys.detail(id),
    queryFn: () => hrScholarshipsApi.getDetail(id),
    enabled: Boolean(id) && enabled,
    staleTime: 5 * 60 * 1000
  });
};

