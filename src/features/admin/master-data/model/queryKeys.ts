import type { AdminJobIndustryFilters, AdminMasterDataFilters, MasterDataResource } from './types';

export const adminMasterDataKeys = {
  all: () => ['admin-master-data'] as const,
  resourceRoot: (resource: MasterDataResource) =>
    [...adminMasterDataKeys.all(), resource] as const,
  resource: (resource: MasterDataResource, filters?: AdminMasterDataFilters) =>
    [
      ...adminMasterDataKeys.resourceRoot(resource),
      filters?.search?.trim() ?? '',
      filters?.status ?? 'all'
    ] as const,
  jobIndustries: (filters?: AdminJobIndustryFilters) =>
    adminMasterDataKeys.resource('job-industries', filters)
};
