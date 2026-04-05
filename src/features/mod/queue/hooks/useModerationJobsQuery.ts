import { useQuery } from '@tanstack/react-query';
import { moderationApi } from '../api/moderationApi';
import { moderationQueueKeys } from '../model/queryKeys';
import type { JobModerationStatusFilter } from '../model/types';

export const useModerationJobsQuery = (
  status: JobModerationStatusFilter,
  keyword?: string,
) => {
  return useQuery({
    queryKey: moderationQueueKeys.jobList(status, keyword),
    queryFn: () => moderationApi.getJobs(status, keyword),
  });
};
