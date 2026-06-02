import { useQuery } from '@tanstack/react-query';
import { moderationApi } from '../api/moderationApi';
import { moderationQueueKeys } from '../model/queryKeys';

export const useModerationJobDetailQuery = (jobId: string | null) => {
  return useQuery({
    queryKey: moderationQueueKeys.jobDetail(jobId ?? ''),
    queryFn: () => moderationApi.getJobDetail(jobId!),
    enabled: Boolean(jobId),
  });
};
