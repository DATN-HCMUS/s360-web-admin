import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { hrJobsApi } from '../api/jobsApi';
import { hrJobKeys } from '../model/queryKeys';
import type { HrJobQuestionsUpsertInput } from '../model/types';

export const useJobQuestionsQuery = (jobId: string) => {
  return useQuery({
    queryKey: hrJobKeys.questions(jobId),
    queryFn: () => hrJobsApi.getQuestions(jobId),
    enabled: Boolean(jobId)
  });
};

export const useUpsertJobQuestionsMutation = (jobId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: HrJobQuestionsUpsertInput) => hrJobsApi.upsertQuestions({ jobId, payload }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: hrJobKeys.questions(jobId) });
      queryClient.invalidateQueries({ queryKey: hrJobKeys.detail(jobId) });
      queryClient.invalidateQueries({ queryKey: hrJobKeys.lists() });
    }
  });
};
