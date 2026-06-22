import { useQuery } from '@tanstack/react-query';
import adminCareerMetricsApi from '../api/adminCareerMetricsApi';
import { adminCareerKeys } from '../model/queryKeys';
import type { TrendDataPoint } from '../model/types';

export const useCareerTrends = (metric: string, start?: string, end?: string, groupBy = 'day') => {
  return useQuery<TrendDataPoint[]>({
    queryKey: adminCareerKeys.trends(metric, start, end, groupBy),
    queryFn: () => adminCareerMetricsApi.getTrends({ metric, start_date: start, end_date: end, group_by: groupBy }),
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    retry: 1
  });
};

export default useCareerTrends;
