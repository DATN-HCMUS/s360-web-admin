import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminPostApi } from '../api/adminPostApi';
import { adminPostKeys } from '../model/queryKeys';
import type { CreateEventPostInput } from '../model/types';

export const useCreateEventPost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateEventPostInput) => adminPostApi.createEventPost(input),
    onSuccess: (post) => {
      queryClient.invalidateQueries({ queryKey: adminPostKeys.all });
      queryClient.setQueryData(adminPostKeys.detail(post.id), post);
    }
  });
};
