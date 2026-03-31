export { hrJobsApi } from './api/jobsApi';
export { hrJobKeys } from './model/queryKeys';
export {
  isJobPublished,
  getPublishStatusText,
  datetimeLocalToISO,
  isoToDatetimeLocal,
  formatPublishDateForDisplay,
  getPublishStatusColor,
  getPublishStatusIcon
} from './utils/publishDateUtils';

export type {
  HrJob,
  HrJobDetail,
  HrJobListItem,
  HrJobStatus,
  HrJobFilterParams,
  HrJobStatusCounts,
  HrJobCreateInput,
  HrJobUpdateInput,
  FilterOption,
  FilterField,
  FilterOptionsResponseData,
  JobCompanyDetail,
  JobLocationDetail,
  JobSalaryDetail,
  JobSkill,
  CandidateStatus,
  CandidateInfo,
  CandidateItem,
  GetCandidatesParams,
  CandidatesResponse
} from './model/types';

export { useJobsQuery } from './hooks/useJobsQuery';
export { useJobDetailQuery } from './hooks/useJobDetailQuery';
export { useJobStatusCountsQuery } from './hooks/useJobStatusCountsQuery';
export { useJobFilterOptionsQuery } from './hooks/useJobFilterOptionsQuery';
export { useJobCandidatesQuery, useUpdateCandidateStatusMutation } from './hooks/useJobCandidates';
export {
  useCreateJobMutation,
  useUpdateJobMutation,
  useDeleteJobMutation,
  useDuplicateJobMutation,
  useUpdateJobStatusMutation
} from './hooks/useJobMutations';

// Compatibility aliases for current pages/components.
export { hrJobKeys as jobKeys } from './model/queryKeys';
export { useJobsQuery as useJobs } from './hooks/useJobsQuery';
export { useJobDetailQuery as useJob } from './hooks/useJobDetailQuery';
export { useJobStatusCountsQuery as useJobStatusCounts } from './hooks/useJobStatusCountsQuery';
export { useJobFilterOptionsQuery as useJobFilterOptions } from './hooks/useJobFilterOptionsQuery';
export { useCreateJobMutation as useCreateJob } from './hooks/useJobMutations';
export { useUpdateJobMutation as useUpdateJob } from './hooks/useJobMutations';
export { useDeleteJobMutation as useDeleteJob } from './hooks/useJobMutations';
export { useDuplicateJobMutation as useDuplicateJob } from './hooks/useJobMutations';
export { useUpdateJobStatusMutation as useUpdateJobStatus } from './hooks/useJobMutations';
