import { useQuery } from '@tanstack/react-query';
import { adminClubApi } from '../api/adminClubApi';
import { adminClubKeys } from '../model/queryKeys';

export const useClubDashboard = (clubId: string) => {
  return useQuery({
    queryKey: adminClubKeys.dashboard(clubId),
    queryFn: () => adminClubApi.getDashboard(clubId),
    enabled: !!clubId
  });
};
