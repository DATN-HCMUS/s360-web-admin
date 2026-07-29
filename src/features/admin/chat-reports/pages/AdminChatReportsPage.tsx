import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Chip,
  IconButton,
  LinearProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography
} from '@mui/material';
import { Refresh as RefreshIcon, Visibility as VisibilityIcon } from '@mui/icons-material';
import PageShell from 'shared/ui/components/PageShell';
import { DataEmptyState } from 'shared/ui/components/DataStates';
import { formatDateTimeSafe } from 'shared/formatters/dateTime';
import { useTranslation } from 'react-i18next';
import apiClient from 'shared/api/client';
import { ROLE_COLOR_MAP } from '../constants/chatReportUi';
import ChatReportDetailDialog from '../components/ChatReportDetailDialog';

/* ---------- types ---------- */

export interface ChatReportMessage {
  role: string;
  text: string;
  cards?: Array<{ type: string; data: Record<string, unknown> }>;
  followUpSuggestions?: string[];
  actionProposals?: Record<string, unknown>;
}

export interface ChatReport {
  id: string;
  userId: string;
  sessionId: string;
  reason: string | null;
  messages: ChatReportMessage[];
  createdAt: string;
  user?: {
    id: string;
    fullName?: string;
    email?: string;
  };
}

interface ChatReportResponse {
  data: ChatReport[];
}

/* ---------- helpers ---------- */

function getRoleColor(role: string): 'primary' | 'success' | 'warning' | 'default' {
  return ROLE_COLOR_MAP[role] ?? 'default';
}

function getUserLabel(r: ChatReport, fallback: string): string {
  return r.user?.fullName || r.user?.email || (r.userId ? r.userId.slice(0, 8) : fallback);
}

function extractRows(response: unknown): ChatReport[] {
  if (response && typeof response === 'object' && 'data' in response && Array.isArray(response.data)) {
    return response.data as ChatReport[];
  }
  return Array.isArray(response) ? (response as ChatReport[]) : [];
}

function formatCardForClipboard(card: { type: string; data: Record<string, unknown> }): string {
  return `[Card: ${card.type}] ${JSON.stringify(card.data)}`;
}

function buildFullTranscript(report: ChatReport): string {
  const lines: string[] = [
    '=== Chat Report ===',
    `Session: ${report.sessionId}`,
    `User: ${report.user?.fullName ?? report.user?.email ?? report.userId}`,
    `Date: ${report.createdAt}`,
    report.reason ? `Reason: ${report.reason}` : '',
    ''
  ].filter(Boolean);

  report.messages?.forEach((rawMsg: any, i) => {
    const cards = rawMsg.cards || undefined;
    const followUps = rawMsg.followUpSuggestions || rawMsg.follow_up_suggestions || undefined;
    lines.push(`[${rawMsg.role.toUpperCase()} #${i + 1}]`);
    if (rawMsg.text) lines.push(rawMsg.text);
    if (cards && cards.length > 0) {
      cards.forEach((card: any) => {
        lines.push(formatCardForClipboard(card));
      });
    }
    if (followUps && followUps.length > 0 && rawMsg.role === 'assistant') {
      lines.push('\u{1F4AC} Follow-up suggestions:');
      followUps.forEach((f: string) => lines.push(`  \u2022 ${f}`));
    }
    lines.push('');
  });

  return lines.join('\n');
}

/* ---------- page ---------- */

const AdminChatReportsPage = () => {
  const { t } = useTranslation();
  const [selectedReport, setSelectedReport] = useState<ChatReport | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const { data: response, isLoading, isFetching, refetch, error } = useQuery({
    queryKey: ['admin-chat-reports'],
    queryFn: async () => {
      const res = await apiClient.get<ChatReportResponse>('/ai/admin/reports');
      return res.data;
    }
  });

  const rows = extractRows(response);
  const isEmpty = !isLoading && rows.length === 0;
  const userFallback = t('common.unknown');

  const handleViewDetail = (report: ChatReport) => {
    setSelectedReport(report);
    setDetailOpen(true);
  };

  return (
    <PageShell
      eyebrow={t('admin.chatReports.eyebrow')}
      title={t('admin.chatReports.title')}
      subtitle={t('admin.chatReports.subtitle')}
      actions={
        <Tooltip title={t('admin.chatReports.refresh')}>
          <IconButton onClick={() => refetch()} disabled={isFetching}>
            <RefreshIcon />
          </IconButton>
        </Tooltip>
      }
    >
      {(isLoading || isFetching) && <LinearProgress sx={{ mb: 2, borderRadius: 1 }} />}

      {error && (
        <Paper variant="outlined" sx={{ p: 2, borderColor: 'error.main', bgcolor: (theme) => theme.palette.error.main + '0A' }}>
          <Typography color="error" variant="body2">
            {t('admin.chatReports.loadError', 'Failed to load reports')}: {(error as Error).message}
          </Typography>
        </Paper>
      )}

      <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'action.hover' }}>
                <TableCell sx={{ fontWeight: 600 }}>{t('common.time')}</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{t('admin.chatReports.colSession')}</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{t('admin.chatReports.colUser')}</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{t('common.reason')}</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{t('admin.chatReports.colMessages')}</TableCell>
                <TableCell align="center" sx={{ fontWeight: 600 }}>
                  {t('common.actions')}
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.id} hover>
                  <TableCell>
                    <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                      {formatDateTimeSafe(r.createdAt, { fallback: '\u2014' })}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: 12 }}>
                      {r.sessionId || '\u2014'}
                    </Typography>
                  </TableCell>
                  <TableCell>{getUserLabel(r, userFallback)}</TableCell>
                  <TableCell>
                    {r.reason ? (
                      <Typography variant="body2" sx={{ maxWidth: 200 }} noWrap>
                        {r.reason}
                      </Typography>
                    ) : (
                      <Chip label={t('admin.chatReports.noReason')} size="small" variant="outlined" />
                    )}
                  </TableCell>
                  <TableCell>
                    <Chip label={t('admin.chatReports.msgCount', { count: r.messages?.length ?? 0 })} size="small" />
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title={t('admin.chatReports.viewDetail')}>
                      <IconButton size="small" onClick={() => handleViewDetail(r)}>
                        <VisibilityIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
              {isEmpty && (
                <TableRow>
                  <TableCell colSpan={6}>
                    <DataEmptyState message={t('admin.chatReports.noReports')} sx={{ py: 4 }} />
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <ChatReportDetailDialog
        open={detailOpen}
        report={selectedReport}
        onClose={() => setDetailOpen(false)}
        getRoleColor={getRoleColor}
        getUserLabel={(r) => getUserLabel(r, userFallback)}
        buildFullTranscript={buildFullTranscript}
      />
    </PageShell>
  );
};

export default AdminChatReportsPage;