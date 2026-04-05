import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminMasterDataApi } from '../api/adminMasterDataApi';
import { adminMasterDataKeys } from '../model/queryKeys';
import type { AdminCreateMasterDataInput, MasterDataResource } from '../model/types';

export const useCreateJobIndustry = (resource: MasterDataResource = 'job-industries') => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: AdminCreateMasterDataInput) => adminMasterDataApi.create(resource, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminMasterDataKeys.resourceRoot(resource) });
    }
  });
};
