import { useMutation, useQueryClient } from '@tanstack/react-query';
import { hrJobsApi } from '../api/jobsApi';
import { hrJobKeys } from '../model/queryKeys';
import type { HrJobCreateInput, HrJobStatusUpdate, HrJobUpdateInput } from '../model/types';

export const useCreateJobMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (jobData: HrJobCreateInput) => hrJobsApi.create(jobData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: hrJobKeys.lists() });
      queryClient.invalidateQueries({ queryKey: hrJobKeys.statusCounts() });
    }
  });
};

export const useUpdateJobMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, jobData }: { id: string; jobData: HrJobUpdateInput }) => hrJobsApi.update({ id, jobData }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: hrJobKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: hrJobKeys.lists() });
      queryClient.invalidateQueries({ queryKey: hrJobKeys.statusCounts() });
    }
  });
};

export const useDeleteJobMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => hrJobsApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: hrJobKeys.lists() });
      queryClient.invalidateQueries({ queryKey: hrJobKeys.statusCounts() });
    }
  });
};

export const useDuplicateJobMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => hrJobsApi.duplicate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: hrJobKeys.lists() });
      queryClient.invalidateQueries({ queryKey: hrJobKeys.statusCounts() });
    }
  });
};

export const useUpdateJobStatusMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status, reason }: { id: string; status: HrJobStatusUpdate; reason?: string }) =>
      hrJobsApi.updateStatus({ id, status, reason }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: hrJobKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: hrJobKeys.lists() });
      queryClient.invalidateQueries({ queryKey: hrJobKeys.statusCounts() });
      queryClient.invalidateQueries({ queryKey: hrJobKeys.moderationLogs(variables.id) });
    }
  });
};

export const usePublishJobNowMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => hrJobsApi.publishNow(id),
    onSuccess: (_, jobId) => {
      queryClient.invalidateQueries({ queryKey: hrJobKeys.detail(jobId) });
      queryClient.invalidateQueries({ queryKey: hrJobKeys.lists() });
      queryClient.invalidateQueries({ queryKey: hrJobKeys.statusCounts() });
      queryClient.invalidateQueries({ queryKey: hrJobKeys.moderationLogs(jobId) });
    }
  });
};

export const useRegenerateAiSummaryMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => hrJobsApi.regenerateAiSummary(id),
    onSuccess: (_, jobId) => {
      queryClient.invalidateQueries({ queryKey: hrJobKeys.detail(jobId) });
      queryClient.invalidateQueries({ queryKey: hrJobKeys.lists() });
    }
  });
};

export const useRegenerateJobAiSummaryMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => hrJobsApi.regenerateAiSummary(id),
    onSuccess: (_, jobId) => {
      queryClient.invalidateQueries({ queryKey: hrJobKeys.detail(jobId) });
      queryClient.invalidateQueries({ queryKey: hrJobKeys.lists() });
    }
  });
};

export const useCreateModerationAppealMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ jobId, reason }: { jobId: string; reason: string }) => hrJobsApi.createModerationAppeal({ jobId, reason }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: hrJobKeys.detail(variables.jobId) });
      queryClient.invalidateQueries({ queryKey: hrJobKeys.moderationLogs(variables.jobId) });
      queryClient.invalidateQueries({ queryKey: hrJobKeys.lists() });
    }
  });
};
