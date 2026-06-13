import type {
  JobModerationStatusFilter,
  ModerationAppealStatusFilter,
  ModerationStatusFilter,
} from './types';

export const moderationQueueKeys = {
  all: ['moderation-queue'] as const,
  reports: () => [...moderationQueueKeys.all, 'reports'] as const,
  reportList: (status: ModerationStatusFilter) =>
    [...moderationQueueKeys.reports(), { status }] as const,
  jobs: () => [...moderationQueueKeys.all, 'jobs'] as const,
  jobList: (status: JobModerationStatusFilter, keyword?: string) =>
    [...moderationQueueKeys.jobs(), { status, keyword: keyword ?? '' }] as const,
  jobDetail: (jobId: string) => [...moderationQueueKeys.jobs(), 'detail', jobId] as const,
  appeals: () => [...moderationQueueKeys.all, 'appeals'] as const,
  appealList: (status: ModerationAppealStatusFilter, keyword?: string) =>
    [...moderationQueueKeys.appeals(), { status, keyword: keyword ?? '' }] as const,
};
