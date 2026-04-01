import { useQuery } from '@tanstack/react-query';
import { moderationApi } from '../api/moderationApi';
import { moderationQueueKeys } from '../model/queryKeys';
import type { ModerationStatusFilter } from '../model/types';

export const useModerationReportsQuery = (
  status: ModerationStatusFilter,
) => {
  return useQuery({
    queryKey: moderationQueueKeys.reportList(status),
    queryFn: () => moderationApi.getReports(status),
  });
};
