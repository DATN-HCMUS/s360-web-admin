import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminCompanyApi } from '../api/adminCompanyApi';
import { adminCompanyKeys } from '../model/queryKeys';

export const useApproveCompany = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: adminCompanyApi.approve,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminCompanyKeys.pending() });
    }
  });
};
