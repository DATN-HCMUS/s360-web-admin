import { useMutation, useQueryClient } from '@tanstack/react-query';
import { notifyError, notifySuccess } from 'utils/notification';
import { hrScholarshipsApi } from '../api/scholarshipsApi';
import { hrScholarshipsKeys } from '../model/queryKeys';
import type { HrApplicationActionStatus, HrScholarshipCreateInput, HrScholarshipUpdateInput } from '../model/types';

export const useCreateScholarshipMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: HrScholarshipCreateInput) => hrScholarshipsApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: hrScholarshipsKeys.lists() });
      queryClient.invalidateQueries({ queryKey: hrScholarshipsKeys.stats() });
      notifySuccess('Scholarship created successfully');
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      notifyError(err.response?.data?.message || 'Failed to create scholarship');
    }
  });
};

export const useUpdateScholarshipMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
      scholarship
    }: {
      id: string;
      payload?: HrScholarshipUpdateInput;
      scholarship?: HrScholarshipUpdateInput;
    }) => hrScholarshipsApi.update(id, payload || scholarship || {}),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: hrScholarshipsKeys.lists() });
      queryClient.invalidateQueries({ queryKey: hrScholarshipsKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: hrScholarshipsKeys.stats() });
      notifySuccess('Scholarship updated successfully');
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      notifyError(err.response?.data?.message || 'Failed to update scholarship');
    }
  });
};

export const useDeleteScholarshipMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => hrScholarshipsApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: hrScholarshipsKeys.lists() });
      queryClient.invalidateQueries({ queryKey: hrScholarshipsKeys.stats() });
      notifySuccess('Scholarship deleted successfully');
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      notifyError(err.response?.data?.message || 'Failed to delete scholarship');
    }
  });
};

export const useDuplicateScholarshipMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => hrScholarshipsApi.duplicate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: hrScholarshipsKeys.lists() });
      queryClient.invalidateQueries({ queryKey: hrScholarshipsKeys.stats() });
      notifySuccess('Scholarship duplicated successfully');
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      notifyError(err.response?.data?.message || 'Failed to duplicate scholarship');
    }
  });
};

export const useUploadScholarshipImageMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, file, uploadType = 'public' }: { id: string; file: File; uploadType?: 'public' | 'private' | 'user' }) =>
      hrScholarshipsApi.uploadImage(id, file, uploadType),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: hrScholarshipsKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: hrScholarshipsKeys.lists() });
      notifySuccess('Image uploaded successfully');
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      notifyError(err.response?.data?.message || 'Failed to upload image');
    }
  });
};

export const useUpdateScholarshipApplicationStatusMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      scholarshipId,
      applicationId,
      status,
      feedback
    }: {
      scholarshipId: string;
      applicationId: string;
      status: HrApplicationActionStatus;
      feedback?: string;
    }) => hrScholarshipsApi.updateApplicationStatus(scholarshipId, applicationId, { status, feedback }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: hrScholarshipsKeys.applications() });
      queryClient.invalidateQueries({
        queryKey: hrScholarshipsKeys.applicationDetail(variables.scholarshipId, variables.applicationId)
      });
      notifySuccess('Application status updated successfully');
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      notifyError(err.response?.data?.message || 'Failed to update application status');
    }
  });
};
