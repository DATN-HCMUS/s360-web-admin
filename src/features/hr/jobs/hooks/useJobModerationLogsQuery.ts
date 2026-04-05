import { useQuery } from '@tanstack/react-query';
import { hrJobsApi } from '../api/jobsApi';
import { hrJobKeys } from '../model/queryKeys';

export const useJobModerationLogsQuery = (jobId: string) => {
  return useQuery({
    queryKey: hrJobKeys.moderationLogs(jobId),
    queryFn: () => hrJobsApi.getModerationLogs(jobId),
    enabled: Boolean(jobId)
  });
};
