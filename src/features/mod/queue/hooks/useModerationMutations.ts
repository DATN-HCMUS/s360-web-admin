import { useMutation, useQueryClient } from '@tanstack/react-query';
import { moderationApi } from '../api/moderationApi';
import { moderationQueueKeys } from '../model/queryKeys';

export const useModerateReportMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: moderationApi.moderateReport,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: moderationQueueKeys.reports() });
    },
  });
};

export const useModerateJobMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: moderationApi.moderateJob,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: moderationQueueKeys.jobs() });
    },
  });
};
