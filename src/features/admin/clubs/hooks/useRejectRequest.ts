import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminClubApi } from '../api/adminClubApi';
import { adminClubKeys } from '../model/queryKeys';

export const useRejectRequest = (clubId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: adminClubApi.rejectRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminClubKeys.requests(clubId) });
      queryClient.invalidateQueries({ queryKey: adminClubKeys.dashboard(clubId) });
    }
  });
};
