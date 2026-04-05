import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { hrJobsApi } from '../api/jobsApi';
import { hrJobKeys } from '../model/queryKeys';
import type { GetCandidatesParams, CandidateStatus } from '../model/types';

export const useJobCandidatesQuery = (jobId: string, params?: GetCandidatesParams) => {
  return useQuery({
    queryKey: [...hrJobKeys.candidates(jobId), params ?? {}],
    queryFn: () => hrJobsApi.getCandidates(jobId, params),
    enabled: Boolean(jobId)
  });
};

export const useRetryAiScoringMutation = (jobId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (applicationId: string) => hrJobsApi.retryAiScoring(applicationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: hrJobKeys.candidates(jobId) });
    }
  });
};

export const useUpdateCandidateStatusMutation = (jobId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ applicationId, status }: { applicationId: string; status: CandidateStatus }) =>
      hrJobsApi.updateCandidateStatus({ jobId, applicationId, status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: hrJobKeys.candidates(jobId) });
      queryClient.invalidateQueries({ queryKey: hrJobKeys.detail(jobId) });
    }
  });
};
