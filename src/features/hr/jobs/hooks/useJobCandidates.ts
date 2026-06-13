import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { hrJobsApi } from '../api/jobsApi';
import { hrJobKeys } from '../model/queryKeys';
import type { GetCandidatesParams, CandidateUpdatableStatus } from '../model/types';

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
    mutationFn: ({
      applicationId,
      status,
      offerExpiresAt,
      note
    }: {
      applicationId: string;
      status: CandidateUpdatableStatus;
      offerExpiresAt?: string;
      note?: string;
    }) => hrJobsApi.updateCandidateStatus({ jobId, applicationId, status, offerExpiresAt, note }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: hrJobKeys.candidates(jobId) });
      queryClient.invalidateQueries({ queryKey: hrJobKeys.detail(jobId) });
    }
  });
};

export const useApplicationResumeUrlQuery = (applicationId: string | null) => {
  return useQuery({
    queryKey: hrJobKeys.resumeUrl(applicationId ?? ''),
    queryFn: () => hrJobsApi.getApplicationResumeUrl(applicationId!),
    enabled: Boolean(applicationId),
    staleTime: 0, // always treat as stale so the inline-flagged URL is fetched fresh
    gcTime: 5 * 60 * 1000, // keep in memory for 5 min to avoid duplicate requests
    refetchOnMount: true
  });
};
