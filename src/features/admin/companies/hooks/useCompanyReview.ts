import { useMemo, useState } from 'react';
import { notifyError, notifySuccess } from 'utils/notification';
import { parseApiError } from 'shared/api/error';
import { normalizeCompanyVerificationStatus } from 'shared/status/companyVerificationStatus';
import {
  useApproveCompany,
  usePendingCompanies,
  useRejectCompany,
  useRejectProfileUpdate,
  useRequestProfileUpdateChanges,
  useRequestResubmission
} from '../index';
import type { AdminCompanyItem } from '../model/types';
import type { StatusFilter, ContextFilter, ReasonActionType, SortOption } from '../model/adminCompanyHelpers';

export interface ReasonDialog {
  company: AdminCompanyItem;
  action: ReasonActionType;
}

export function useCompanyReview() {
  const { data: companies = [], isLoading, isError } = usePendingCompanies();
  const approveMutation = useApproveCompany();
  const rejectMutation = useRejectCompany();
  const resubmitMutation = useRequestResubmission();
  const rejectProfileUpdateMutation = useRejectProfileUpdate();
  const requestProfileUpdateChangesMutation = useRequestProfileUpdateChanges();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [contextFilter, setContextFilter] = useState<ContextFilter>('all');
  const [selectedCompany, setSelectedCompany] = useState<AdminCompanyItem | null>(null);
  const [reasonDialog, setReasonDialog] = useState<ReasonDialog | null>(null);
  const [reasonInput, setReasonInput] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('updated_desc');
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const [isSocialLinksExpanded, setIsSocialLinksExpanded] = useState(false);
  const [expandedReviewNotes, setExpandedReviewNotes] = useState<Record<string, boolean>>({});

  const filteredCompanies = useMemo(
    () =>
      companies.filter((c) => {
        const statusMatched = statusFilter === 'all' || normalizeCompanyVerificationStatus(c.verificationStatus) === statusFilter;
        const contextMatched = contextFilter === 'all' || c.reviewContext?.type === contextFilter;
        return statusMatched && contextMatched;
      }),
    [companies, statusFilter, contextFilter]
  );

  const sortedCompanies = useMemo(() => {
    const list = [...filteredCompanies];
    if (sortBy === 'name_asc') return list.sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === 'status_priority') {
      const priority: Record<string, number> = { pending_review: 0, requires_resubmission: 1, rejected: 2, approved: 3 };
      const contextPriority: Record<string, number> = {
        first_submission: 0,
        admin_requested_resubmission: 1,
        profile_update_after_approved: 2,
        unknown: 9
      };
      return list.sort((a, b) => {
        const pa = priority[normalizeCompanyVerificationStatus(a.verificationStatus)] ?? 99;
        const pb = priority[normalizeCompanyVerificationStatus(b.verificationStatus)] ?? 99;
        if (pa !== pb) return pa - pb;
        const ca = contextPriority[a.reviewContext?.type ?? 'unknown'] ?? 99;
        const cb = contextPriority[b.reviewContext?.type ?? 'unknown'] ?? 99;
        if (ca !== cb) return ca - cb;
        return new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime();
      });
    }
    return list.sort((a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime());
  }, [filteredCompanies, sortBy]);

  const statusCounts = useMemo(
    () => ({
      pending: companies.filter((c) => normalizeCompanyVerificationStatus(c.verificationStatus) === 'pending_review').length,
      requiresResubmission: companies.filter((c) => normalizeCompanyVerificationStatus(c.verificationStatus) === 'requires_resubmission')
        .length,
      rejected: companies.filter((c) => normalizeCompanyVerificationStatus(c.verificationStatus) === 'rejected').length,
      approved: companies.filter((c) => normalizeCompanyVerificationStatus(c.verificationStatus) === 'approved').length
    }),
    [companies]
  );

  const contextCounts = useMemo(
    () => ({
      firstSubmission: companies.filter((c) => c.reviewContext?.type === 'first_submission').length,
      profileUpdate: companies.filter((c) => c.reviewContext?.type === 'profile_update_after_approved').length,
      adminResubmission: companies.filter((c) => c.reviewContext?.type === 'admin_requested_resubmission').length
    }),
    [companies]
  );

  const openReasonDialog = (company: AdminCompanyItem, action: ReasonActionType) => {
    setReasonDialog({ company, action });
    setReasonInput('');
  };

  const closeReasonDialog = () => {
    setReasonDialog(null);
    setReasonInput('');
  };

  const closeDetailsDialog = () => {
    setSelectedCompany(null);
    setIsDescriptionExpanded(false);
    setIsSocialLinksExpanded(false);
    setExpandedReviewNotes({});
  };

  const handleApprove = async (company: AdminCompanyItem) => {
    try {
      await approveMutation.mutateAsync({ companyId: company.id });
      notifySuccess('Đã duyệt công ty.');
    } catch (error) {
      notifyError(parseApiError(error, 'Không thể duyệt công ty.').message);
    }
  };

  const handleConfirmReasonAction = async () => {
    if (!reasonDialog) return;
    const reason = reasonInput.trim();
    if (reason.length < 5) {
      notifyError('Lý do phải có ít nhất 5 ký tự.');
      return;
    }

    try {
      const isProfileUpdateContext = reasonDialog.company.reviewContext?.type === 'profile_update_after_approved';
      if (reasonDialog.action === 'reject') {
        if (isProfileUpdateContext) {
          await rejectProfileUpdateMutation.mutateAsync({ companyId: reasonDialog.company.id, reason });
        } else {
          await rejectMutation.mutateAsync({ companyId: reasonDialog.company.id, reason });
        }
        notifySuccess(isProfileUpdateContext ? 'Đã từ chối cập nhật hồ sơ. Công ty vẫn giữ trạng thái đã duyệt.' : 'Đã từ chối công ty.');
      } else {
        if (isProfileUpdateContext) {
          await requestProfileUpdateChangesMutation.mutateAsync({ companyId: reasonDialog.company.id, reason });
        } else {
          await resubmitMutation.mutateAsync({ companyId: reasonDialog.company.id, reason });
        }
        if (isProfileUpdateContext) {
          notifySuccess('Đã yêu cầu chỉnh sửa cập nhật hồ sơ. Công ty vẫn giữ trạng thái đã duyệt.');
        } else {
          notifySuccess(
            normalizeCompanyVerificationStatus(reasonDialog.company.verificationStatus) === 'rejected'
              ? 'Đã mở lại công ty về trạng thái cần nộp lại.'
              : 'Đã yêu cầu nộp lại.'
          );
        }
      }
      closeReasonDialog();
    } catch (error) {
      notifyError(
        parseApiError(error, reasonDialog.action === 'reject' ? 'Không thể từ chối công ty.' : 'Không thể yêu cầu nộp lại.').message
      );
    }
  };

  const isActionPending =
    rejectMutation.isPending ||
    resubmitMutation.isPending ||
    rejectProfileUpdateMutation.isPending ||
    requestProfileUpdateChangesMutation.isPending;

  return {
    companies,
    isLoading,
    isError,
    sortedCompanies,
    statusCounts,
    contextCounts,
    statusFilter,
    setStatusFilter,
    contextFilter,
    setContextFilter,
    sortBy,
    setSortBy,
    selectedCompany,
    setSelectedCompany,
    reasonDialog,
    reasonInput,
    setReasonInput,
    isDescriptionExpanded,
    setIsDescriptionExpanded,
    isSocialLinksExpanded,
    setIsSocialLinksExpanded,
    expandedReviewNotes,
    setExpandedReviewNotes,
    approveMutation,
    isActionPending,
    openReasonDialog,
    closeReasonDialog,
    closeDetailsDialog,
    handleApprove,
    handleConfirmReasonAction
  };
}
