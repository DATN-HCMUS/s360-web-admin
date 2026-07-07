import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminEventApi } from '../api/adminEventApi';
import { adminEventKeys } from '../model/queryKeys';

export const useCreateEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: adminEventApi.createEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminEventKeys.all });
    }
  });
};
