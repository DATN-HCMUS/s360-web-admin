import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminMasterDataApi } from '../api/adminMasterDataApi';
import { adminMasterDataKeys } from '../model/queryKeys';
import type { AdminUpdateMasterDataInput, MasterDataResource } from '../model/types';

export const useUpdateJobIndustry = (resource: MasterDataResource = 'job-industries') => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: AdminUpdateMasterDataInput) => adminMasterDataApi.update(resource, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminMasterDataKeys.resourceRoot(resource) });
    }
  });
};
