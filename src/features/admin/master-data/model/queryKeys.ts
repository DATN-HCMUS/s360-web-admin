import type {
  AdminFunctionSkillFilters,
  AdminIndustryFunctionFilters,
  AdminJobIndustryFilters,
  AdminMasterDataFilters,
  MasterDataResource
} from './types';

export const adminMasterDataKeys = {
  all: () => ['admin-master-data'] as const,
  mappingsRoot: () => [...adminMasterDataKeys.all(), 'mappings'] as const,
  industryFunctions: (filters?: AdminIndustryFunctionFilters) =>
    [
      ...adminMasterDataKeys.mappingsRoot(),
      'industry-functions',
      filters?.industryId ?? 'all',
      filters?.functionId ?? 'all',
      filters?.search?.trim() ?? ''
    ] as const,
  functionSkills: (filters?: AdminFunctionSkillFilters) =>
    [
      ...adminMasterDataKeys.mappingsRoot(),
      'function-skills',
      filters?.functionId ?? 'all',
      filters?.skillId ?? 'all',
      filters?.type ?? 'all',
      filters?.search?.trim() ?? ''
    ] as const,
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
