import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminEventApi } from '../api/adminEventApi';
import { adminEventKeys } from '../model/queryKeys';

export const useUpdateEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: adminEventApi.updateEvent,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: adminEventKeys.all });
      queryClient.setQueryData(adminEventKeys.detail(data.id), data);
    }
  });
};
