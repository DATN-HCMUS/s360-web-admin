import { useQuery } from '@tanstack/react-query';
import { adminClubApi } from '../api/adminClubApi';
import { adminClubKeys } from '../model/queryKeys';
import type { MemberRequestFilters } from '../model/types';

export const useClubMembers = (clubId: string) => {
  return useQuery({
    queryKey: adminClubKeys.members(clubId),
    queryFn: () => adminClubApi.listClubMembers(clubId),
    enabled: !!clubId,
    staleTime: 0,
    refetchOnMount: 'always'
  });
};

export const useMemberRequests = (clubId: string, filters?: MemberRequestFilters) => {
  return useQuery({
    queryKey: adminClubKeys.requests(clubId, filters),
    queryFn: () => adminClubApi.listMemberRequests(clubId, filters),
    enabled: !!clubId,
    staleTime: 0,
    refetchOnMount: 'always'
  });
};

export const useMemberRequest = (requestId: string) => {
  return useQuery({
    queryKey: adminClubKeys.requestDetail(requestId),
    queryFn: () => adminClubApi.getMemberRequest(requestId),
    enabled: !!requestId
  });
};
