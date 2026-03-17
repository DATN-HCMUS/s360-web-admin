import { useQuery } from '@tanstack/react-query';
import { hrScholarshipsApi } from '../api/scholarshipsApi';
import { hrScholarshipsKeys } from '../model/queryKeys';

export const useScholarshipStatsQuery = () => {
  return useQuery({
    queryKey: hrScholarshipsKeys.stats(),
    queryFn: () => hrScholarshipsApi.getStats(),
    staleTime: 5 * 60 * 1000
  });
};

