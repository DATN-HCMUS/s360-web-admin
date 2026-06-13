import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAppSelector } from 'app/store/hooks';
import { getRoleDashboardRoute } from 'shared/access-control/rbac/routeAccess';
import { notifySuccess, notifyError } from 'utils/notification';
import { parseApiError } from 'shared/api/error';
import { useOnboardingStatus } from './useOnboardingStatus';
import { useCreateCompany } from './useCreateCompany';
import { useSubmitCompanyReview } from './useSubmitCompanyReview';
import { useWithdrawCompanySubmission } from './useWithdrawCompanySubmission';
import { useReviewHistory } from './useReviewHistory';
import { useJobIndustriesQuery, useMyCompanyQuery } from 'features/hr/company';
import { getCompanyVerificationStatusMeta } from 'shared/status/companyVerificationStatus';
import type { CreateOnboardingCompanyInput } from '../model/types';

export function useOnboardingPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const role = useAppSelector((state) => state.adminAuth.role);

  const [createForm, setCreateForm] = useState<CreateOnboardingCompanyInput>({
    name: '',
    jobIndustryId: '',
    contactEmail: '',
    contactPhone: '',
    websiteUrl: '',
    address: '',
    taxCode: '',
    businessLicenseUrl: ''
  });
  const [actionDialog, setActionDialog] = useState<{ type: 'submit' | 'withdraw' } | null>(null);

  const { data: industries = [] } = useJobIndustriesQuery();

  const onboardingStatusQuery = useOnboardingStatus();
  const {
    data: onboardingStatus,
    isLoading: isCheckingStatus,
    isError: isOnboardingStatusError,
    error: onboardingStatusError,
    refetch: refetchOnboardingStatus
  } = onboardingStatusQuery;

  const { data: linkedCompany } = useMyCompanyQuery(Boolean(onboardingStatus?.isLinked));

  const portalStatus = onboardingStatus?.portalStatus?.toLowerCase() ?? null;
  const companyStatus = onboardingStatus?.companyStatus?.toLowerCase() ?? null;
  const workflowType = onboardingStatus?.workflowType ?? null;
  const hasEverBeenApproved = Boolean(onboardingStatus?.hasEverBeenApproved);
  const allowedActions = onboardingStatus?.allowedActions ?? [];
  const isApproved = onboardingStatus?.isLinked && portalStatus === 'active' && companyStatus === 'approved';

  useEffect(() => {
    if (isApproved) {
      navigate(getRoleDashboardRoute(role ?? 'HR'), { replace: true });
      return;
    }
    if (workflowType === 'profile_update' || hasEverBeenApproved) {
      navigate('/hr/company', { replace: true });
    }
  }, [isApproved, workflowType, hasEverBeenApproved, navigate, role]);

  const reviewHistoryQuery = useReviewHistory(Boolean(onboardingStatus?.isLinked));
  const reviewHistory = reviewHistoryQuery.data ?? [];

  const latestAdminReviewLog =
    reviewHistory.find((log) => {
      const toStatus = log.toStatus?.toLowerCase();
      const fromStatus = log.fromStatus?.toLowerCase();
      const isHrAction =
        (toStatus === 'pending_review' && ['unverified', 'requires_resubmission'].includes(fromStatus)) ||
        (toStatus === 'unverified' && fromStatus === 'pending_review');
      return !isHrAction;
    }) ?? null;

  const createMutation = useCreateCompany();
  const submitReviewMutation = useSubmitCompanyReview();
  const withdrawMutation = useWithdrawCompanySubmission();

  const canSubmitReview = onboardingStatus?.isLinked && allowedActions.includes('submit_for_review');
  const canWithdrawSubmission = onboardingStatus?.isLinked && allowedActions.includes('withdraw_submission');

  const formatStatus = (value?: string | null) =>
    value
      ? value
          .replace(/_/g, ' ')
          .toLowerCase()
          .replace(/\b\w/g, (c) => c.toUpperCase())
      : 'Không xác định';

  const statusMessage = (() => {
    if (portalStatus === 'pending_approval')
      return t('onboarding.status.pendingApproval', 'Tài khoản của bạn đang chờ chủ sở hữu công ty phê duyệt.');
    if (!companyStatus) return t('onboarding.status.unknown', 'Hiện chưa có trạng thái công ty.');
    if (companyStatus === 'unverified') return t('onboarding.status.unverified', 'Hãy hoàn thiện hồ sơ công ty và gửi duyệt.');
    if (companyStatus === 'pending_review') return t('onboarding.status.pending', 'Công ty của bạn đang được duyệt.');
    if (companyStatus === 'approved') return t('onboarding.status.approved', 'Công ty của bạn đã được duyệt.');
    if (companyStatus === 'requires_resubmission') return t('onboarding.status.resubmit', 'Vui lòng cập nhật hồ sơ và gửi lại để duyệt.');
    if (companyStatus === 'rejected') return t('onboarding.status.rejected', 'Công ty của bạn đã bị từ chối. Vui lòng liên hệ hỗ trợ.');
    return t('onboarding.status.unknown', 'Hiện chưa có trạng thái công ty.');
  })();

  const statusSeverity = portalStatus === 'pending_approval' ? 'warning' : getCompanyVerificationStatusMeta(companyStatus).alertSeverity;

  const handleCreateField = (field: keyof CreateOnboardingCompanyInput, value: string) => {
    setCreateForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleCreateCompany = () => {
    if (!createForm.name.trim() || !createForm.jobIndustryId) {
      notifyError(t('onboarding.createRequired', 'Vui lòng nhập tên công ty và ngành nghề.'));
      return;
    }
    const payload: CreateOnboardingCompanyInput = {
      name: createForm.name.trim(),
      jobIndustryId: createForm.jobIndustryId,
      contactEmail: createForm.contactEmail?.trim() || undefined,
      contactPhone: createForm.contactPhone?.trim() || undefined,
      websiteUrl: createForm.websiteUrl?.trim() || undefined,
      address: createForm.address?.trim() || undefined,
      taxCode: createForm.taxCode?.trim() || undefined,
      businessLicenseUrl: createForm.businessLicenseUrl?.trim() || undefined
    };
    createMutation.mutate(payload, {
      onSuccess: () => {
        notifySuccess(t('onboarding.createSuccess', 'Đã tạo công ty. Hãy hoàn thiện hồ sơ và gửi duyệt.'));
      },
      onError: (err: unknown) => {
        notifyError(parseApiError(err, t('onboarding.notify.error')).message);
      }
    });
  };

  const handleSubmitReview = () => {
    submitReviewMutation.mutate(undefined, {
      onSuccess: () => {
        notifySuccess(t('onboarding.submitSuccess', 'Hồ sơ công ty đã được gửi duyệt.'));
      },
      onError: (err: unknown) => {
        notifyError(parseApiError(err, t('onboarding.notify.error')).message);
      }
    });
  };

  const handleWithdraw = () => {
    withdrawMutation.mutate(undefined, {
      onSuccess: () => {
        notifySuccess(t('onboarding.withdrawSuccess', 'Đã rút yêu cầu duyệt. Bạn có thể chỉnh sửa và gửi lại.'));
      },
      onError: (err: unknown) => {
        notifyError(parseApiError(err, t('onboarding.notify.error')).message);
      }
    });
  };

  return {
    t,
    isCheckingStatus,
    isOnboardingStatusError,
    onboardingStatusError,
    refetchOnboardingStatus,
    onboardingStatus,
    linkedCompany,
    portalStatus,
    companyStatus,
    statusMessage,
    statusSeverity,
    latestAdminReviewLog,
    reviewHistory,
    reviewHistoryQuery,
    canSubmitReview,
    canWithdrawSubmission,
    formatStatus,
    createForm,
    handleCreateField,
    handleCreateCompany,
    createMutation,
    submitReviewMutation,
    withdrawMutation,
    actionDialog,
    setActionDialog,
    handleSubmitReview,
    handleWithdraw,
    industries
  };
}
