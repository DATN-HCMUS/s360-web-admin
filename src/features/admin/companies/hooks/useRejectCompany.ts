import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminCompanyApi } from '../api/adminCompanyApi';
import { adminCompanyKeys } from '../model/queryKeys';

export const useRejectCompany = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: adminCompanyApi.reject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminCompanyKeys.pending() });
    }
  });
};
