import { useQuery } from '@tanstack/react-query';
import { moderationApi } from '../api/moderationApi';
import { moderationQueueKeys } from '../model/queryKeys';
import type { ModerationAppealStatusFilter } from '../model/types';

export const useModerationAppealsQuery = (
  status: ModerationAppealStatusFilter,
  keyword?: string,
) => {
  return useQuery({
    queryKey: moderationQueueKeys.appealList(status, keyword),
    queryFn: () => moderationApi.getAppeals(status, keyword),
  });
};
