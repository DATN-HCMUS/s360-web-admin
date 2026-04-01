import { useQuery } from '@tanstack/react-query';
import { adminMasterDataApi } from '../api/adminMasterDataApi';
import { adminMasterDataKeys } from '../model/queryKeys';
import type { AdminMasterDataFilters, MasterDataResource } from '../model/types';

export const useJobIndustries = (
  filters?: AdminMasterDataFilters,
  resource: MasterDataResource = 'job-industries'
) => {
  return useQuery({
    queryKey: adminMasterDataKeys.resource(resource, filters),
    queryFn: () => adminMasterDataApi.list(resource, filters)
  });
};
