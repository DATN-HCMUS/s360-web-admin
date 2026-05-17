import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminEventApi } from '../api/adminEventApi';
import { adminEventKeys } from '../model/queryKeys';

export const useDeleteEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: adminEventApi.deleteEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminEventKeys.all });
    }
  });
};
