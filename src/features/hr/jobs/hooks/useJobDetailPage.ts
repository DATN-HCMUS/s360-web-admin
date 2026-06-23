import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  useJob,
  useDeleteJob,
  useDuplicateJob,
  usePublishJobNow,
  useUpdateJobStatus,
  useCreateModerationAppealMutation,
  useJobModerationLogs,
  useRegenerateAiSummaryMutation
} from 'features/hr/jobs';
import { parseApiError } from 'shared/api/error';
import { notifyError, notifySuccess } from 'utils/notification';
import { LIFECYCLE_STATUS_META, LIFECYCLE_TRANSITIONS, normalizeLifecycleStatus } from '../model/jobLifecycle';
import type { HrJobLifecycleStatus } from '../model/types';

export const useJobDetailPage = (id: string) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [selectedNextStatus, setSelectedNextStatus] = useState<HrJobLifecycleStatus | ''>('');
  const [statusReason, setStatusReason] = useState('');
  const [appealDialogOpen, setAppealDialogOpen] = useState(false);
  const [appealReason, setAppealReason] = useState('');

  const { data: job, isLoading, isError } = useJob(id);
  const { data: moderationLogsData } = useJobModerationLogs(id);
  const deleteJobMutation = useDeleteJob();
  const duplicateJobMutation = useDuplicateJob();
  const publishNowMutation = usePublishJobNow();
  const updateStatusMutation = useUpdateJobStatus();
  const createAppealMutation = useCreateModerationAppealMutation();
  const regenerateAiSummaryMutation = useRegenerateAiSummaryMutation();

  const currentLifecycleStatus = normalizeLifecycleStatus(job?.status);
  const availableTransitions = LIFECYCLE_TRANSITIONS[currentLifecycleStatus] ?? [];
  const canUpdateLifecycle = Boolean(id && availableTransitions.length > 0);

  const latestDeletionLog = useMemo(() => {
    const logs = moderationLogsData?.logs ?? [];
    const deletionLogs = logs.filter((log) => log.toStatus === 'deleted');
    if (deletionLogs.length === 0) return null;
    return [...deletionLogs].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
  }, [moderationLogsData?.logs]);

  const isModerationDeleted =
    !!latestDeletionLog && (latestDeletionLog.fromStatus === 'hidden_by_report' || latestDeletionLog.fromStatus === 'pending_moderation');

  const canCreateAppeal = Boolean(id) && currentLifecycleStatus === 'deleted' && isModerationDeleted;

  const publishDateMs = job?.publishDate ? new Date(job.publishDate).getTime() : NaN;
  const isApprovedForPublishNow = currentLifecycleStatus === 'active' || job?.isActive === true;
  const canPublishNow = Boolean(id) && isApprovedForPublishNow && Number.isFinite(publishDateMs) && publishDateMs > Date.now();

  const handleBack = () => navigate('/hr/jobs');
  const handleEdit = () => navigate(`/hr/jobs/${id}/edit`);

  const handleDuplicate = () => {
    duplicateJobMutation.mutate(id, {
      onSuccess: (newJob: { id?: string }) => {
        if (newJob?.id) navigate(`/hr/jobs/${newJob.id}`);
      }
    });
  };

  const handleDelete = () => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa tin tuyển dụng này không?')) return;
    deleteJobMutation.mutate(id, { onSuccess: () => navigate('/hr/jobs') });
  };

  const handleOpenStatusDialog = () => {
    if (!canUpdateLifecycle) return;
    setSelectedNextStatus(availableTransitions[0]);
    setStatusReason('');
    setStatusDialogOpen(true);
  };

  const handleCloseStatusDialog = () => {
    if (!updateStatusMutation.isPending) setStatusDialogOpen(false);
  };

  const handleConfirmStatusUpdate = () => {
    if (!id || !selectedNextStatus) return;
    const trimmedReason = statusReason.trim();
    if (selectedNextStatus === 'rejected' && !trimmedReason) {
      notifyError('Vui lòng nhập lý do từ chối để HR có thể xử lý và gửi duyệt lại.');
      return;
    }
    updateStatusMutation.mutate(
      { id, status: selectedNextStatus, reason: trimmedReason || undefined },
      {
        onSuccess: () => {
          notifySuccess(`Đã cập nhật trạng thái sang "${LIFECYCLE_STATUS_META[selectedNextStatus].label}".`);
          setStatusDialogOpen(false);
          setStatusReason('');
          setActiveTab(2);
          if (selectedNextStatus === 'deleted') navigate('/hr/jobs');
        },
        onError: (error) => notifyError(parseApiError(error, 'Không thể cập nhật trạng thái bài đăng.').message)
      }
    );
  };

  const handlePublishNow = () => {
    if (!id || !canPublishNow) return;
    publishNowMutation.mutate(id, {
      onSuccess: () => notifySuccess('Đã đăng tin tuyển dụng ngay lập tức.'),
      onError: (error) => notifyError(parseApiError(error, 'Không thể đăng tin tuyển dụng ngay lúc này.').message)
    });
  };

  const handleOpenAppealDialog = () => {
    if (canCreateAppeal) {
      setAppealReason('');
      setAppealDialogOpen(true);
    }
  };
  const handleCloseAppealDialog = () => {
    if (!createAppealMutation.isPending) setAppealDialogOpen(false);
  };

  const handleRegenerateAiSummary = () => {
    if (!id) return;
    regenerateAiSummaryMutation.mutate(id, {
      onSuccess: () => notifySuccess('Đã gửi yêu cầu tạo AI Summary.'),
      onError: (error) => notifyError(parseApiError(error, 'Không thể tạo AI Summary lúc này.').message)
    });
  };

  const handleSubmitAppeal = () => {
    if (!id) return;
    const reason = appealReason.trim();
    if (reason.length < 10) {
      notifyError('Lý do kháng nghị cần tối thiểu 10 ký tự.');
      return;
    }
    createAppealMutation.mutate(
      { jobId: id, reason },
      {
        onSuccess: () => {
          notifySuccess('Đã gửi kháng nghị kiểm duyệt thành công.');
          setAppealDialogOpen(false);
          setAppealReason('');
        },
        onError: (error) => notifyError(parseApiError(error, 'Không thể gửi kháng nghị lúc này.').message)
      }
    );
  };

  return {
    job,
    isLoading,
    isError,
    activeTab,
    setActiveTab,
    statusDialogOpen,
    selectedNextStatus,
    setSelectedNextStatus,
    statusReason,
    setStatusReason,
    appealDialogOpen,
    appealReason,
    setAppealReason,
    currentLifecycleStatus,
    availableTransitions,
    canUpdateLifecycle,
    canCreateAppeal,
    canPublishNow,
    deleteJobMutation,
    duplicateJobMutation,
    publishNowMutation,
    updateStatusMutation,
    createAppealMutation,
    handleBack,
    handleEdit,
    handleDuplicate,
    handleDelete,
    handleOpenStatusDialog,
    handleCloseStatusDialog,
    handleConfirmStatusUpdate,
    handlePublishNow,
    handleOpenAppealDialog,
    handleCloseAppealDialog,
    handleSubmitAppeal,
    handleRegenerateAiSummary,
    regenerateAiSummaryMutation
  };
};
