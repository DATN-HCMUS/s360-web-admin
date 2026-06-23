/* eslint-disable no-unused-vars, @typescript-eslint/no-unused-vars */
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import {
  Chip,
  LinearProgress,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tooltip,
  Typography
} from '@mui/material';
import PageShell from 'shared/ui/components/PageShell';
import { DataEmptyState } from 'shared/ui/components/DataStates';
import { formatDateTimeSafe } from 'shared/formatters/dateTime';
import { useTranslation } from 'react-i18next';
import apiClient from 'shared/api/client';
import { ACTION_COLOR_MAP, ACTION_LABEL_MAP } from '../constants/auditLogUi';
import AuditLogFilters from '../components/AuditLogFilters';

interface AuditLogItem {
  id: string;
  action: string;
  actor_account_id: string | null;
  actor_email: string | null;
  actor_role: string | null;
  resource_type: string | null;
  resource_id: string | null;
  resource_label: string | null;
  company_id: string | null;
  company_name: string | null;
  ip_address: string | null;
  created_at: string;
}

interface AuditLogResponse {
  data: AuditLogItem[];
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

const AdminAuditLogsPage = () => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Number(searchParams.get('page') ?? '0');
  const rowsPerPage = Number(searchParams.get('limit') ?? '20');
  const filterAction = searchParams.get('action') ?? '';
  const filterResourceType = searchParams.get('resourceType') ?? '';
  const filterActorRole = searchParams.get('actorRole') ?? '';
  const filterActorAccountId = searchParams.get('actorAccountId') ?? '';
  const filterFrom = searchParams.get('from') ?? '';
  const filterTo = searchParams.get('to') ?? '';

  const setPage = (v: number) =>
    setSearchParams(
      (p) => {
        if (v > 0) p.set('page', String(v));
        else p.delete('page');
        return p;
      },
      { replace: true }
    );
  const setRowsPerPage = (v: number) =>
    setSearchParams(
      (p) => {
        if (v !== 20) p.set('limit', String(v));
        else p.delete('limit');
        return p;
      },
      { replace: true }
    );
  const setFilterAction = (v: string) =>
    setSearchParams(
      (p) => {
        if (v) p.set('action', v);
        else p.delete('action');
        return p;
      },
      { replace: true }
    );
  const setFilterResourceType = (v: string) =>
    setSearchParams(
      (p) => {
        if (v) p.set('resourceType', v);
        else p.delete('resourceType');
        return p;
      },
      { replace: true }
    );
  const setFilterActorRole = (v: string) =>
    setSearchParams(
      (p) => {
        if (v) p.set('actorRole', v);
        else p.delete('actorRole');
        return p;
      },
      { replace: true }
    );
  const setFilterActorAccountId = (v: string) =>
    setSearchParams(
      (p) => {
        if (v) p.set('actorAccountId', v);
        else p.delete('actorAccountId');
        return p;
      },
      { replace: true }
    );
  const setFilterFrom = (v: string) =>
    setSearchParams(
      (p) => {
        if (v) p.set('from', v);
        else p.delete('from');
        return p;
      },
      { replace: true }
    );
  const setFilterTo = (v: string) =>
    setSearchParams(
      (p) => {
        if (v) p.set('to', v);
        else p.delete('to');
        return p;
      },
      { replace: true }
    );

  const queryParams = useMemo(
    () => ({
      page: page + 1,
      limit: rowsPerPage,
      ...(filterAction ? { action: filterAction } : {}),
      ...(filterResourceType ? { resourceType: filterResourceType } : {}),
      ...(filterActorRole ? { actorRole: filterActorRole } : {}),
      ...(filterActorAccountId.trim() ? { actorAccountId: filterActorAccountId.trim() } : {}),
      ...(filterFrom ? { from: filterFrom } : {}),
      ...(filterTo ? { to: filterTo } : {})
    }),
    [page, rowsPerPage, filterAction, filterResourceType, filterActorRole, filterActorAccountId, filterFrom, filterTo]
  );

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ['admin-audit-logs', queryParams],
    queryFn: async () => {
      const res = await apiClient.get<AuditLogResponse>('/admin/audit-logs', {
        params: queryParams
      });
      return res.data;
    }
  });

  const rows = useMemo(() => data?.data ?? [], [data]);
  const total = data?.meta?.total ?? 0;

  const handleResetFilters = () => {
    setSearchParams({}, { replace: true });
  };

  const hasActiveFilters = Boolean(
    filterAction || filterResourceType || filterActorRole || filterActorAccountId.trim() || filterFrom || filterTo
  );

  return (
    <PageShell eyebrow={t('admin.auditLogs.eyebrow')} title={t('admin.auditLogs.title')} subtitle={t('admin.auditLogs.subtitle')}>
      {(isLoading || isFetching) && <LinearProgress sx={{ mb: 2, borderRadius: 1 }} />}

      <AuditLogFilters
        filterAction={filterAction}
        onFilterActionChange={(value) => {
          setFilterAction(value);
          setPage(0);
        }}
        filterResourceType={filterResourceType}
        onFilterResourceTypeChange={(value) => {
          setFilterResourceType(value);
          setPage(0);
        }}
        filterActorRole={filterActorRole}
        onFilterActorRoleChange={(value) => {
          setFilterActorRole(value);
          setPage(0);
        }}
        filterActorAccountId={filterActorAccountId}
        onFilterActorAccountIdChange={(value) => {
          setFilterActorAccountId(value);
          setPage(0);
        }}
        filterFrom={filterFrom}
        onFilterFromChange={(value) => {
          setFilterFrom(value);
          setPage(0);
        }}
        filterTo={filterTo}
        onFilterToChange={(value) => {
          setFilterTo(value);
          setPage(0);
        }}
        hasActiveFilters={hasActiveFilters}
        onReset={handleResetFilters}
        onRefresh={() => refetch()}
      />

      <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'action.hover' }}>
                <TableCell sx={{ fontWeight: 600 }}>{t('common.time')}</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{t('fields.actionType')}</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{t('fields.object')}</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{t('admin.auditLogs.actor')}</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{t('admin.auditLogs.colRole')}</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{t('admin.auditLogs.colCompany')}</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{t('admin.auditLogs.colIP')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id} hover>
                  <TableCell>
                    <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                      {formatDateTimeSafe(row.created_at, { fallback: '—' })}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={ACTION_LABEL_MAP[row.action] ?? row.action}
                      color={ACTION_COLOR_MAP[row.action] ?? 'default'}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    <Stack spacing={0.25}>
                      <Typography variant="body2" fontWeight={600}>
                        {row.resource_type ?? '—'}
                      </Typography>
                      {row.resource_id && (
                        <Tooltip title={row.resource_id}>
                          <Typography variant="caption" color="text.secondary" noWrap sx={{ maxWidth: 160 }}>
                            {row.resource_label ?? row.resource_id}
                          </Typography>
                        </Tooltip>
                      )}
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Tooltip title={row.actor_account_id ?? ''}>
                      <Typography variant="body2" noWrap sx={{ maxWidth: 160 }}>
                        {row.actor_email ?? row.actor_account_id ?? t('admin.auditLogs.system')}
                      </Typography>
                    </Tooltip>
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption">{row.actor_role ?? '—'}</Typography>
                  </TableCell>
                  <TableCell>
                    {row.company_id ? (
                      <Tooltip title={row.company_id}>
                        <Typography variant="caption" color="text.secondary" noWrap sx={{ maxWidth: 160 }}>
                          {row.company_name ?? row.company_id}
                        </Typography>
                      </Tooltip>
                    ) : (
                      <Typography variant="caption" color="text.secondary">
                        —
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption" color="text.secondary">
                      {row.ip_address ?? '—'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))}
              {rows.length === 0 && !isLoading && (
                <TableRow>
                  <TableCell colSpan={7}>
                    <DataEmptyState message={t('admin.auditLogs.noLogs')} sx={{ py: 4 }} />
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={total}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(event) => {
            const newLimit = parseInt(event.target.value, 10);
            setSearchParams(
              (p) => {
                if (newLimit !== 20) p.set('limit', String(newLimit));
                else p.delete('limit');
                p.delete('page');
                return p;
              },
              { replace: true }
            );
          }}
          rowsPerPageOptions={[10, 20, 50, 100]}
          labelRowsPerPage={t('common.rowsPerPage')}
          labelDisplayedRows={({ from, to, count }) => `${from}–${to} / ${count}`}
        />
      </Paper>
    </PageShell>
  );
};

export default AdminAuditLogsPage;
