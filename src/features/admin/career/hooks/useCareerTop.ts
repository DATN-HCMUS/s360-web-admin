import { useQuery } from '@tanstack/react-query';
import adminCareerMetricsApi from '../api/adminCareerMetricsApi';
import { adminCareerKeys } from '../model/queryKeys';
import type { TopItem } from '../model/types';

export const useCareerTop = (metric: string, limit = 5) => {
  return useQuery<TopItem[]>({
    queryKey: adminCareerKeys.top(metric, limit),
    queryFn: () => adminCareerMetricsApi.getTop(metric, limit),
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    retry: 1
  });
};

export default useCareerTop;
