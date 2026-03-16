import { useMutation, useQueryClient } from '@tanstack/react-query';
import { hrJobsApi } from '../api/jobsApi';
import { hrJobKeys } from '../model/queryKeys';
import type { HrJobCreateInput, HrJobStatus, HrJobUpdateInput } from '../model/types';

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
    mutationFn: ({ id, status }: { id: string; status: HrJobStatus }) => hrJobsApi.updateStatus({ id, status }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: hrJobKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: hrJobKeys.lists() });
      queryClient.invalidateQueries({ queryKey: hrJobKeys.statusCounts() });
    }
  });
};

