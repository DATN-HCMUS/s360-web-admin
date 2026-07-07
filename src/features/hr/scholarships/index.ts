export { hrScholarshipsApi } from './api/scholarshipsApi';

export { useScholarshipsQuery } from './hooks/useScholarshipsQuery';
export { useScholarshipDetailQuery } from './hooks/useScholarshipDetailQuery';
export { useScholarshipApplicationsQuery } from './hooks/useScholarshipApplicationsQuery';
export { useScholarshipApplicationDetailQuery } from './hooks/useScholarshipApplicationDetailQuery';
export { useScholarshipStatsQuery } from './hooks/useScholarshipStatsQuery';
export {
  useCreateScholarshipMutation,
  useUpdateScholarshipMutation,
  useDeleteScholarshipMutation,
  useDuplicateScholarshipMutation,
  useUploadScholarshipImageMutation,
  useUpdateScholarshipApplicationStatusMutation
} from './hooks/useScholarshipMutations';

export { hrScholarshipsKeys } from './model/queryKeys';
export type {
  HrScholarship,
  HrScholarshipStatus,
  HrScholarshipCreateInput,
  HrScholarshipUpdateInput,
  HrScholarshipListItem,
  HrScholarshipListParams,
  HrApplicationStatus,
  HrApplicationActionStatus,
  HrScholarshipApplicationItem,
  HrScholarshipApplicationDetail,
  HrScholarshipApplicationsParams,
  HrPaginatedResult
} from './model/types';

export { mapApplicationStatusToUi } from './model/mappers';
export { scholarshipStatusSchema, scholarshipFormSchema } from './validation/scholarshipSchema';
export type { ScholarshipFormInput } from './validation/scholarshipSchema';
export { useScholarshipsUiStore } from './store/scholarshipsUiStore';

export { ScholarshipsPage, ScholarshipCreatePage, ScholarshipEditPage, ScholarshipDetailPage, ScholarshipApplicationsPage } from './pages';

// Compatibility aliases for legacy page migration.
export { useScholarshipsQuery as useScholarships } from './hooks/useScholarshipsQuery';
export { useScholarshipDetailQuery as useScholarshipDetail } from './hooks/useScholarshipDetailQuery';
export { useScholarshipApplicationsQuery as useGetApplications } from './hooks/useScholarshipApplicationsQuery';
export { useScholarshipApplicationDetailQuery as useApplicationDetail } from './hooks/useScholarshipApplicationDetailQuery';
export { useScholarshipStatsQuery as useStatsSummary } from './hooks/useScholarshipStatsQuery';
export { useCreateScholarshipMutation as useCreateScholarship } from './hooks/useScholarshipMutations';
export { useUpdateScholarshipMutation as useUpdateScholarship } from './hooks/useScholarshipMutations';
export { useDeleteScholarshipMutation as useDeleteScholarship } from './hooks/useScholarshipMutations';
export { useDuplicateScholarshipMutation as useDuplicateScholarship } from './hooks/useScholarshipMutations';
export { useUploadScholarshipImageMutation as useUploadScholarshipImage } from './hooks/useScholarshipMutations';
export { useUpdateScholarshipApplicationStatusMutation as useUpdateApplicationStatus } from './hooks/useScholarshipMutations';
