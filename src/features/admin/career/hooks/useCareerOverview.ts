import { useQuery } from '@tanstack/react-query';
import adminCareerMetricsApi from '../api/adminCareerMetricsApi';
import { adminCareerKeys } from '../model/queryKeys';

export const useCareerOverview = (period = '30d') => {
  return useQuery({
    queryKey: adminCareerKeys.overview(period),
    queryFn: () => adminCareerMetricsApi.getOverview(period),
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    retry: 1
  });
};

export default useCareerOverview;
