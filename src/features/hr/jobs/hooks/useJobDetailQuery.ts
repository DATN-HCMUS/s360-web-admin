import { useQuery } from '@tanstack/react-query';
import { hrJobsApi } from '../api/jobsApi';
import { hrJobKeys } from '../model/queryKeys';
import type { HrJobDetail } from '../model/types';

const AI_SUMMARY_PENDING_STATUSES: ReadonlySet<string> = new Set(['queued', 'generating']);

export const useJobDetailQuery = (id: string) => {
  return useQuery({
    queryKey: hrJobKeys.detail(id),
    queryFn: () => hrJobsApi.getDetail(id),
    enabled: Boolean(id),
    refetchInterval: (query) => {
      const status = (query.state.data as HrJobDetail | undefined)?.aiSummaryStatus;
      return status && AI_SUMMARY_PENDING_STATUSES.has(status) ? 4000 : false;
    }
  });
};
