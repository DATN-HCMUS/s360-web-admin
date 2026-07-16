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

  // Pagination states
  const [page, setPage] = useState(0); // MUI TablePagination is 0-indexed
  const [limit, setLimit] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');

  const { data, isLoading, isError } = usePendingCompanies({
    page: page + 1, // backend is 1-indexed
    limit,
    status: statusFilter,
    context: contextFilter,
    sortBy,
    search: searchQuery || undefined
  });

  const companies = data?.data ?? [];
  const meta = data?.meta;
  const sortedCompanies = companies; // already filtered and sorted by server

  const statusCounts = useMemo(
    () => ({
      pending: meta?.statusCounts?.pending ?? 0,
      requiresResubmission: meta?.statusCounts?.requiresResubmission ?? 0,
      rejected: meta?.statusCounts?.rejected ?? 0,
      approved: meta?.statusCounts?.approved ?? 0
    }),
    [meta?.statusCounts]
  );

  const contextCounts = useMemo(
    () => ({
      firstSubmission: meta?.contextCounts?.firstSubmission ?? 0,
      profileUpdate: meta?.contextCounts?.profileUpdate ?? 0,
      adminResubmission: meta?.contextCounts?.adminResubmission ?? 0
    }),
    [meta?.contextCounts]
  );

  const handleStatusChange = (status: StatusFilter) => {
    setStatusFilter(status);
    setPage(0);
  };

  const handleContextChange = (context: ContextFilter) => {
    setContextFilter(context);
    setPage(0);
  };

  const handleSortChange = (sort: SortOption) => {
    setSortBy(sort);
    setPage(0);
  };

  const handleSearchChange = (search: string) => {
    setSearchQuery(search);
    setPage(0);
  };

  const handleLimitChange = (nextLimit: number) => {
    setLimit(nextLimit);
    setPage(0);
  };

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
    setStatusFilter: handleStatusChange,
    contextFilter,
    setContextFilter: handleContextChange,
    sortBy,
    setSortBy: handleSortChange,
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
    handleConfirmReasonAction,
    page,
    setPage,
    limit,
    setLimit: handleLimitChange,
    searchQuery,
    setSearchQuery: handleSearchChange,
    totalCount: meta?.total ?? 0
  };
}
