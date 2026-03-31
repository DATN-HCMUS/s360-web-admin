import type { HrScholarshipApplicationsParams, HrScholarshipListParams } from './types';

export const hrScholarshipsKeys = {
  all: ['hr', 'scholarships'] as const,
  lists: () => [...hrScholarshipsKeys.all, 'list'] as const,
  list: (params: HrScholarshipListParams) => [...hrScholarshipsKeys.lists(), params] as const,
  details: () => [...hrScholarshipsKeys.all, 'detail'] as const,
  detail: (id: string) => [...hrScholarshipsKeys.details(), id] as const,
  stats: () => [...hrScholarshipsKeys.all, 'stats'] as const,
  applications: () => [...hrScholarshipsKeys.all, 'applications'] as const,
  applicationsByScholarship: (id: string, params: HrScholarshipApplicationsParams) =>
    [...hrScholarshipsKeys.applications(), id, params] as const,
  applicationDetails: (scholarshipId: string) => [...hrScholarshipsKeys.applications(), scholarshipId, 'detail'] as const,
  applicationDetail: (scholarshipId: string, applicationId: string) =>
    [...hrScholarshipsKeys.applicationDetails(scholarshipId), applicationId] as const
};
