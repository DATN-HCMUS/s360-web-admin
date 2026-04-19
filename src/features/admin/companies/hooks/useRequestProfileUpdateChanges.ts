import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminCompanyApi } from '../api/adminCompanyApi';
import { adminCompanyKeys } from '../model/queryKeys';

export const useRequestProfileUpdateChanges = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: adminCompanyApi.requestUpdateChanges,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminCompanyKeys.pending() });
    }
  });
};
