import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { hrInterviewsApi } from '../api/interviewsApi';
import { hrInterviewKeys } from '../model/queryKeys';
import type {
  CreateInterviewPayload,
  GenerateSlotsPayload,
  InterviewListParams,
  InterviewStatus,
  UpdateInterviewPayload,
} from '../model/types';

export const useInterviewStats = () => {
  return useQuery({
    queryKey: hrInterviewKeys.stats(),
    queryFn: () => hrInterviewsApi.getStats(),
  });
};

export const useInterviews = (params?: InterviewListParams) => {
  return useQuery({
    queryKey: hrInterviewKeys.list(params as Record<string, unknown>),
    queryFn: () => hrInterviewsApi.getList(params),
  });
};

export const useCreateInterviewMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateInterviewPayload) => hrInterviewsApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: hrInterviewKeys.all });
    },
  });
};

export const useGenerateSlotsMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: GenerateSlotsPayload) => hrInterviewsApi.generateSlots(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: hrInterviewKeys.all });
    },
  });
};

export const useUpdateInterviewStatusMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: InterviewStatus;
    }) => hrInterviewsApi.update(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: hrInterviewKeys.all });
    },
  });
};

export const useUpdateInterviewMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateInterviewPayload;
    }) => hrInterviewsApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: hrInterviewKeys.all });
    },
  });
};

export const useDeleteInterviewMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => hrInterviewsApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: hrInterviewKeys.all });
    },
  });
};
