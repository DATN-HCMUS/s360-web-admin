import { useQuery } from '@tanstack/react-query';
import adminCareerMetricsApi from '../api/adminCareerMetricsApi';
import { adminCareerKeys } from '../model/queryKeys';
import type { DistributionItem } from '../model/types';

export const useCareerDistribution = (by: string) => {
  return useQuery<DistributionItem[]>({
    queryKey: adminCareerKeys.distribution(by),
    queryFn: () => adminCareerMetricsApi.getDistribution(by),
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    retry: 1
  });
};

export default useCareerDistribution;
