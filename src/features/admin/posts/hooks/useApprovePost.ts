import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminPostApi } from '../api/adminPostApi';
import { adminPostKeys } from '../model/queryKeys';

export const useApprovePost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: adminPostApi.approvePost,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: adminPostKeys.all });
      queryClient.setQueryData(adminPostKeys.detail(data.id), data);
    }
  });
};
