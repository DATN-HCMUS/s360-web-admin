export { default as AdminJobIndustriesPage } from './pages/AdminJobIndustriesPage';

export { adminMasterDataApi } from './api/adminMasterDataApi';
export { adminMasterDataKeys } from './model/queryKeys';

export type {
  AdminCreateFunctionSkillInput,
  AdminCreateIndustryFunctionInput,
  AdminCreateMasterDataInput,
  AdminFunctionSkillFilters,
  AdminFunctionSkillMapping,
  AdminIndustryFunctionFilters,
  AdminIndustryFunctionMapping,
  AdminMasterDataFilters,
  AdminMasterDataItem,
  AdminCreateJobIndustryInput,
  AdminJobIndustry,
  AdminJobIndustryFilters,
  AdminUpdateFunctionSkillInput,
  AdminUpdateMasterDataInput,
  FunctionSkillType,
  AdminUpdateJobIndustryInput,
  MasterDataResource,
  MasterDataStatus
} from './model/types';

export { useJobIndustries } from './hooks/useJobIndustries';
export { useCreateJobIndustry } from './hooks/useCreateJobIndustry';
export { useUpdateJobIndustry } from './hooks/useUpdateJobIndustry';
export { useDeactivateJobIndustry } from './hooks/useDeactivateJobIndustry';
export {
  useIndustryFunctionMappings,
  useCreateIndustryFunctionMapping,
  useDeleteIndustryFunctionMapping
} from './hooks/useIndustryFunctionMappings';
export {
  useFunctionSkillMappings,
  useCreateFunctionSkillMapping,
  useUpdateFunctionSkillMapping,
  useDeleteFunctionSkillMapping
} from './hooks/useFunctionSkillMappings';
