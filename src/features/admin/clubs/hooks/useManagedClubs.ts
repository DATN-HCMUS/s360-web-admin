import { useQuery } from '@tanstack/react-query';
import { adminClubApi } from '../api/adminClubApi';
import { adminClubKeys } from '../model/queryKeys';

export const useManagedClubs = () => {
  return useQuery({
    queryKey: adminClubKeys.lists(),
    queryFn: adminClubApi.listManagedClubs
  });
};
