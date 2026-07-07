import {
  Chip,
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
import { DataEmptyState } from 'shared/ui/components/DataStates';
import { formatDateTimeSafe } from 'shared/formatters/dateTime';
import { ACTION_COLOR_MAP, ACTION_LABEL_MAP } from '../constants/auditLogUi';
import type { AuditLogItem } from '../hooks/useHrAuditLogsPage';
import { useTranslation } from 'react-i18next';

interface AuditLogTableProps {
  rows: AuditLogItem[];
  total: number;
  isLoading: boolean;
  page: number;
  rowsPerPage: number;
  setPage: (v: number) => void;
  handleRowsPerPageChange: (v: number) => void;
}

export function AuditLogTable({ rows, total, isLoading, page, rowsPerPage, setPage, handleRowsPerPageChange }: AuditLogTableProps) {
  const { t } = useTranslation();
  return (
    <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: 'action.hover' }}>
              <TableCell sx={{ fontWeight: 600 }}>{t('audit.colTime')}</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>{t('audit.colAction')}</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>{t('audit.colObject')}</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>{t('audit.colActor')}</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>{t('audit.colRole')}</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>{t('audit.colIp')}</TableCell>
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
                    label={t(`audit.actions.${row.action}`, ACTION_LABEL_MAP[row.action] ?? row.action)}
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
                      {row.actor_email ?? row.actor_account_id ?? t('audit.systemActor')}
                    </Typography>
                  </Tooltip>
                </TableCell>
                <TableCell>
                  <Typography variant="caption">{row.actor_role ? t(`audit.roles.${row.actor_role}`, row.actor_role) : '—'}</Typography>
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
                <TableCell colSpan={6}>
                  <DataEmptyState message={t('audit.noLogs')} sx={{ py: 4 }} />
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
        onRowsPerPageChange={(event) => handleRowsPerPageChange(parseInt(event.target.value, 10))}
        rowsPerPageOptions={[10, 20, 50]}
        labelRowsPerPage="Dòng mỗi trang:"
        labelDisplayedRows={({ from, to, count }) => `${from}–${to} / ${count}`}
      />
    </Paper>
  );
}
