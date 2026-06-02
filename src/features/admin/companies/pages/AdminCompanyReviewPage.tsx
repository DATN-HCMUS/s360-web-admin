import PageShell from 'shared/ui/components/PageShell';
import { DataErrorState, DataLoadingState } from 'shared/ui/components/DataStates';
import { useCompanyReview } from '../hooks/useCompanyReview';
import CompanyFilterBar from '../components/CompanyFilterBar';
import CompanyReviewTable from '../components/CompanyReviewTable';
import CompanyReasonDialog from '../components/CompanyReasonDialog';
import CompanyDetailDialog from '../components/CompanyDetailDialog';

export default function AdminCompanyReviewPage() {
  const {
    companies,
    isLoading,
    isError,
    sortedCompanies,
    statusCounts,
    contextCounts,
    statusFilter, setStatusFilter,
    contextFilter, setContextFilter,
    sortBy, setSortBy,
    selectedCompany, setSelectedCompany,
    reasonDialog,
    reasonInput, setReasonInput,
    isDescriptionExpanded, setIsDescriptionExpanded,
    isSocialLinksExpanded, setIsSocialLinksExpanded,
    expandedReviewNotes, setExpandedReviewNotes,
    approveMutation,
    isActionPending,
    openReasonDialog,
    closeReasonDialog,
    closeDetailsDialog,
    handleApprove,
    handleConfirmReasonAction,
  } = useCompanyReview();

  return (
    <PageShell
      eyebrow="Quản trị nền tảng"
      title="Duyệt hồ sơ công ty"
      subtitle="Xét duyệt onboarding và cập nhật hồ sơ theo hàng đợi kiểm duyệt."
    >
      <CompanyFilterBar
        companies={companies}
        statusFilter={statusFilter}
        contextFilter={contextFilter}
        sortBy={sortBy}
        statusCounts={statusCounts}
        contextCounts={contextCounts}
        onStatusChange={setStatusFilter}
        onContextChange={setContextFilter}
        onSortChange={setSortBy}
      />

      {isLoading && <DataLoadingState message="Đang tải hàng đợi duyệt công ty..." />}
      {isError && <DataErrorState message="Không thể tải hàng đợi duyệt công ty." />}

      {!isLoading && !isError && (
        <CompanyReviewTable
          companies={sortedCompanies}
          isApprovePending={approveMutation.isPending}
          onViewDetails={(c) => setSelectedCompany(c)}
          onApprove={(c) => void handleApprove(c)}
          onOpenReasonDialog={openReasonDialog}
        />
      )}

      <CompanyReasonDialog
        dialog={reasonDialog}
        reasonInput={reasonInput}
        isActionPending={isActionPending}
        onReasonChange={setReasonInput}
        onClose={closeReasonDialog}
        onConfirm={() => void handleConfirmReasonAction()}
      />

      <CompanyDetailDialog
        company={selectedCompany}
        isDescriptionExpanded={isDescriptionExpanded}
        isSocialLinksExpanded={isSocialLinksExpanded}
        expandedReviewNotes={expandedReviewNotes}
        onClose={closeDetailsDialog}
        onToggleDescription={() => setIsDescriptionExpanded((p) => !p)}
        onToggleSocialLinks={() => setIsSocialLinksExpanded((p) => !p)}
        onToggleReviewNote={(label) => setExpandedReviewNotes((prev) => ({ ...prev, [label]: !prev[label] }))}
      />
    </PageShell>
  );
}
