import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminMasterDataApi } from '../api/adminMasterDataApi';
import { adminMasterDataKeys } from '../model/queryKeys';
import type { MasterDataResource } from '../model/types';

export const useDeactivateJobIndustry = (resource: MasterDataResource = 'job-industries') => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => adminMasterDataApi.deactivate(resource, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminMasterDataKeys.resourceRoot(resource) });
    }
  });
};
