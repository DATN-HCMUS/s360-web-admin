import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminCompanyApi } from '../api/adminCompanyApi';
import { adminCompanyKeys } from '../model/queryKeys';

export const useRejectProfileUpdate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: adminCompanyApi.rejectUpdate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminCompanyKeys.pending() });
    }
  });
};
