import { LinearProgress } from '@mui/material';
import PageShell from 'shared/ui/components/PageShell';
import { useHrAuditLogsPage } from '../hooks/useHrAuditLogsPage';
import { AuditLogFilterBar } from '../components/AuditLogFilterBar';
import { AuditLogTable } from '../components/AuditLogTable';
import { useTranslation } from 'react-i18next';

const HrAuditLogsPage = () => {
  const { t } = useTranslation();
  const {
    page,
    rowsPerPage,
    filterAction,
    filterResourceType,
    filterFrom,
    filterTo,
    setPage,
    handleRowsPerPageChange,
    setFilterAction,
    setFilterResourceType,
    setFilterFrom,
    setFilterTo,
    handleResetFilters,
    hasActiveFilters,
    rows,
    total,
    isLoading,
    isFetching,
    refetch
  } = useHrAuditLogsPage();

  return (
    <PageShell eyebrow={t('hr.audit.eyebrow')} title={t('hr.audit.title')} subtitle={t('hr.audit.subtitle')}>
      {(isLoading || isFetching) && <LinearProgress sx={{ mb: 2, borderRadius: 1 }} />}

      <AuditLogFilterBar
        filterAction={filterAction}
        filterResourceType={filterResourceType}
        filterFrom={filterFrom}
        filterTo={filterTo}
        hasActiveFilters={hasActiveFilters}
        setFilterAction={setFilterAction}
        setFilterResourceType={setFilterResourceType}
        setFilterFrom={setFilterFrom}
        setFilterTo={setFilterTo}
        setPage={setPage}
        handleResetFilters={handleResetFilters}
        refetch={refetch}
      />

      <AuditLogTable
        rows={rows}
        total={total}
        isLoading={isLoading}
        page={page}
        rowsPerPage={rowsPerPage}
        setPage={setPage}
        handleRowsPerPageChange={handleRowsPerPageChange}
      />
    </PageShell>
  );
};

export default HrAuditLogsPage;
