import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminPostApi } from '../api/adminPostApi';
import { adminPostKeys } from '../model/queryKeys';

// clubId can be provided via hook param (closure) or per-call via mutateAsync({ postId, clubId })
export const useApprovePost = (clubId?: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ postId, clubId: argClubId }: { postId: string; clubId?: string }) =>
      adminPostApi.approvePost({ clubId: argClubId ?? clubId ?? '', postId }),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: adminPostKeys.all });
      queryClient.setQueryData(adminPostKeys.detail(data.id), data);
    }
  });
};
