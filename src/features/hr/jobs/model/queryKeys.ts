import type { HrJobFilterParams } from './types';

export const hrJobKeys = {
  all: ['jobs'] as const,
  lists: () => [...hrJobKeys.all, 'list'] as const,
  list: (params: HrJobFilterParams) => [...hrJobKeys.lists(), params] as const,
  details: () => [...hrJobKeys.all, 'detail'] as const,
  detail: (id: string) => [...hrJobKeys.details(), id] as const,
  statusCounts: () => [...hrJobKeys.all, 'statusCounts'] as const,
  filterOptions: () => [...hrJobKeys.all, 'filterOptions'] as const,
  candidates: (jobId: string) => [...hrJobKeys.all, 'candidates', jobId] as const,
  questions: (jobId: string) => [...hrJobKeys.all, 'questions', jobId] as const,
  moderationLogs: (jobId: string) => [...hrJobKeys.all, 'moderationLogs', jobId] as const,
  resumeUrl: (applicationId: string) => [...hrJobKeys.all, 'resumeUrl', applicationId] as const
};
