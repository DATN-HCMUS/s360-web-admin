// Public API barrel for features/hr/company
export { companyApi } from './api/companyApi';
export { mapCompanyProfile } from './model/mappers';
export { companyKeys } from './model/queryKeys';
export type {
  CompanyJobIndustry,
  CompanyProfile,
  UpdateCompanyProfileDto,
  UploadImageResult,
  UploadCompanyImageParams
} from './model/types';
export { EMPLOYEE_COUNT_OPTIONS } from './model/types';
export { useMyCompanyQuery } from './hooks/useMyCompanyQuery';
export { useUpdateCompanyProfileMutation } from './hooks/useUpdateCompanyProfileMutation';
export { useJobIndustriesQuery } from './hooks/useJobIndustriesQuery';
export { useUploadCompanyImageMutation } from './hooks/useUploadCompanyImageMutation';
export { default as CompanyProfilePage } from './pages/CompanyProfilePage';
export { SectionCard, InfoRow, StatChip } from './components/ProfileComponents';
