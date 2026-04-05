export { default as AdminJobIndustriesPage } from './pages/AdminJobIndustriesPage';

export { adminMasterDataApi } from './api/adminMasterDataApi';
export { adminMasterDataKeys } from './model/queryKeys';

export type {
  AdminCreateMasterDataInput,
  AdminMasterDataFilters,
  AdminMasterDataItem,
  AdminCreateJobIndustryInput,
  AdminJobIndustry,
  AdminJobIndustryFilters,
  AdminUpdateMasterDataInput,
  AdminUpdateJobIndustryInput,
  MasterDataResource,
  MasterDataStatus
} from './model/types';

export { useJobIndustries } from './hooks/useJobIndustries';
export { useCreateJobIndustry } from './hooks/useCreateJobIndustry';
export { useUpdateJobIndustry } from './hooks/useUpdateJobIndustry';
export { useDeactivateJobIndustry } from './hooks/useDeactivateJobIndustry';
