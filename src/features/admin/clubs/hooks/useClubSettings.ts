import { useQuery } from '@tanstack/react-query';
import { adminClubApi } from '../api/adminClubApi';
import { adminClubKeys } from '../model/queryKeys';

export const useClubSettings = (clubId: string) => {
  return useQuery({
    queryKey: adminClubKeys.settings(clubId),
    queryFn: () => adminClubApi.getSettings(clubId),
    enabled: !!clubId
  });
};
