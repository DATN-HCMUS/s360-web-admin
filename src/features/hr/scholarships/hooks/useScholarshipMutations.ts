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
      notifySuccess('Đã tạo học bổng thành công');
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      notifyError(err.response?.data?.message || 'Tạo học bổng thất bại');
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
      notifySuccess('Đã cập nhật học bổng thành công');
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      notifyError(err.response?.data?.message || 'Cập nhật học bổng thất bại');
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
      notifySuccess('Đã xóa học bổng thành công');
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      notifyError(err.response?.data?.message || 'Xóa học bổng thất bại');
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
      notifySuccess('Đã nhân bản học bổng thành công');
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      notifyError(err.response?.data?.message || 'Nhân bản học bổng thất bại');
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
      notifySuccess('Tải ảnh lên thành công');
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      notifyError(err.response?.data?.message || 'Tải ảnh lên thất bại');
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
      notifySuccess('Đã cập nhật trạng thái ứng tuyển thành công');
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      notifyError(err.response?.data?.message || 'Cập nhật trạng thái ứng tuyển thất bại');
    }
  });
};
