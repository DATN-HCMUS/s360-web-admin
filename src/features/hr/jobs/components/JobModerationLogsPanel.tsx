import { Alert, Chip, CircularProgress, Paper, Stack, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { GppMaybe, GppGood, HistoryEdu } from '@mui/icons-material';
import { useJobModerationLogs } from 'features/hr/jobs';
import type { HrJobLifecycleStatus } from '../model/types';

interface JobModerationLogsPanelProps {
  jobId: string;
}

const STATUS_LABEL_MAP: Record<HrJobLifecycleStatus, string> = {
  draft: 'Nháp',
  pending_moderation: 'Chờ duyệt',
  hidden_by_report: 'Ẩn do báo cáo',
  active: 'Đang tuyển',
  rejected: 'Từ chối',
  closed: 'Đã đóng',
  deleted: 'Đã xóa mềm'
};

const STATUS_COLOR_MAP: Record<HrJobLifecycleStatus, 'default' | 'success' | 'warning' | 'error'> = {
  draft: 'default',
  pending_moderation: 'warning',
  hidden_by_report: 'warning',
  active: 'success',
  rejected: 'error',
  closed: 'default',
  deleted: 'default'
};

const getStatusLabel = (status: HrJobLifecycleStatus): string => STATUS_LABEL_MAP[status] ?? status;

const formatDateTime = (value: string): string => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const JobModerationLogsPanel = ({ jobId }: JobModerationLogsPanelProps) => {
  const theme = useTheme();
  const { data, isLoading, isError } = useJobModerationLogs(jobId);

  if (isLoading) {
    return (
      <Stack alignItems="center" justifyContent="center" sx={{ py: 8 }} spacing={1.5}>
        <CircularProgress size={28} />
        <Typography variant="body2" color="text.secondary">
          Đang tải lịch sử duyệt...
        </Typography>
      </Stack>
    );
  }

  if (isError) {
    return <Alert severity="error">Không thể tải lịch sử moderation của job này.</Alert>;
  }

  const logs = data?.logs ?? [];

  if (logs.length === 0) {
    return (
      <Paper elevation={0} sx={{ p: 3, borderRadius: 2.5, border: '1px dashed', borderColor: 'divider' }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <HistoryEdu color="action" />
          <Typography variant="body2" color="text.secondary">
            Chưa có lịch sử moderation cho job này.
          </Typography>
        </Stack>
      </Paper>
    );
  }

  return (
    <Stack spacing={2}>
      {logs.map((log) => (
        <Paper
          key={log.id}
          elevation={0}
          sx={{
            p: 2.5,
            borderRadius: 2.5,
            border: '1px solid',
            borderColor: alpha(theme.palette.divider, 0.8)
          }}
        >
          <Stack spacing={1.5}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} justifyContent="space-between" alignItems={{ sm: 'center' }}>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                <Chip
                  size="small"
                  label={getStatusLabel(log.fromStatus)}
                  color={STATUS_COLOR_MAP[log.fromStatus]}
                  variant="outlined"
                  icon={<GppMaybe />}
                />
                <Typography variant="body2" color="text.secondary">
                  →
                </Typography>
                <Chip size="small" label={getStatusLabel(log.toStatus)} color={STATUS_COLOR_MAP[log.toStatus]} icon={<GppGood />} />
              </Stack>

              <Typography variant="caption" color="text.secondary">
                {formatDateTime(log.createdAt)}
              </Typography>
            </Stack>

            {log.reason && (
              <Typography variant="body2" color="text.secondary">
                Lý do: {log.reason}
              </Typography>
            )}

            {log.actorAccountId && (
              <Typography variant="caption" color="text.disabled">
                Actor: {log.actorAccountId}
              </Typography>
            )}
          </Stack>
        </Paper>
      ))}
    </Stack>
  );
};

export default JobModerationLogsPanel;
