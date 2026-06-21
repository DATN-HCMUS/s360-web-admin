import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminPostApi } from '../api/adminPostApi';
import { adminPostKeys } from '../model/queryKeys';

// clubId can be provided via hook param (closure) or per-call via mutateAsync({ postId, reason, clubId })
export const useDeclinePost = (clubId?: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ postId, reason, clubId: argClubId }: { postId: string; reason: string; clubId?: string }) =>
      adminPostApi.declinePost({ clubId: argClubId ?? clubId ?? '', postId, reason }),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: adminPostKeys.all });
      queryClient.setQueryData(adminPostKeys.detail(data.id), data);
    }
  });
};
