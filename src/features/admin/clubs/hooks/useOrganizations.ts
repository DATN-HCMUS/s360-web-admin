import { useQuery } from '@tanstack/react-query';
import { adminClubApi } from '../api/adminClubApi';
import { clubQueryKeys } from '../model/queryKeys';

export function useOrganizations(search?: string) {
  return useQuery({
    queryKey: [...clubQueryKeys.all, 'organizations', search],
    queryFn: () => adminClubApi.listOrganizations(search),
    staleTime: 5 * 60 * 1000
  });
}
