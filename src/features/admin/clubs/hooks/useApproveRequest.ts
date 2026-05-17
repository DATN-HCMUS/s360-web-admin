import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminClubApi } from '../api/adminClubApi';
import { adminClubKeys } from '../model/queryKeys';

export const useApproveRequest = (clubId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: adminClubApi.approveRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminClubKeys.requests(clubId) });
      queryClient.invalidateQueries({ queryKey: adminClubKeys.dashboard(clubId) });
    }
  });
};
