import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminCompanyApi } from '../api/adminCompanyApi';
import { adminCompanyKeys } from '../model/queryKeys';

export const useRequestResubmission = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: adminCompanyApi.requestResubmission,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminCompanyKeys.pending() });
    }
  });
};
