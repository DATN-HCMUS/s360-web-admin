import PageShell from 'shared/ui/components/PageShell';
import { DataErrorState, DataLoadingState } from 'shared/ui/components/DataStates';
import { useCompanyReview } from '../hooks/useCompanyReview';
import CompanyFilterBar from '../components/CompanyFilterBar';
import CompanyReviewTable from '../components/CompanyReviewTable';
import CompanyReasonDialog from '../components/CompanyReasonDialog';
import CompanyDetailDialog from '../components/CompanyDetailDialog';
import { useTranslation } from 'react-i18next';

export default function AdminCompanyReviewPage() {
  const { t } = useTranslation();
  const {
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
    handleConfirmReasonAction,
    page,
    setPage,
    limit,
    setLimit,
    searchQuery,
    setSearchQuery,
    totalCount
  } = useCompanyReview();

  return (
    <PageShell eyebrow={t('admin.companies.eyebrow')} title={t('admin.companies.title')}>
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
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {isLoading && <DataLoadingState message={t('admin.companies.loading')} />}
      {isError && <DataErrorState message={t('admin.companies.loadError')} />}

      {!isLoading && !isError && (
        <CompanyReviewTable
          companies={sortedCompanies}
          isApprovePending={approveMutation.isPending}
          onViewDetails={(c) => setSelectedCompany(c)}
          onApprove={(c) => void handleApprove(c)}
          onOpenReasonDialog={openReasonDialog}
          page={page}
          limit={limit}
          totalCount={totalCount}
          onPageChange={setPage}
          onLimitChange={setLimit}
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
