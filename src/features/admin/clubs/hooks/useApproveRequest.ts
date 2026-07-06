import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminClubApi } from '../api/adminClubApi';
import { adminClubKeys } from '../model/queryKeys';

export const useApproveRequest = (clubId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ requestId }: { requestId: string }) => adminClubApi.approveRequest({ clubId, requestId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminClubKeys.requests(clubId) });
      queryClient.invalidateQueries({ queryKey: adminClubKeys.dashboard(clubId) });
    }
  });
};
