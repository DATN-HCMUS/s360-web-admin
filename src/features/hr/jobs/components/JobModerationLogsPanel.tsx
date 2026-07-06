import { Chip, CircularProgress, Paper, Stack, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { GppMaybe, GppGood, HistoryEdu } from '@mui/icons-material';
import { useJobModerationLogs } from 'features/hr/jobs';
import type { HrJobLifecycleStatus } from '../model/types';
import { DataErrorState } from 'shared/ui/components/DataStates';
import { formatDateTimeSafe } from 'shared/formatters/dateTime';
import { useTranslation } from 'react-i18next';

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

const JobModerationLogsPanel = ({ jobId }: JobModerationLogsPanelProps) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const { data, isLoading, isError } = useJobModerationLogs(jobId);

  const getStatusLabel = (status: HrJobLifecycleStatus): string => {
    return t('job.jobStatus.' + status, STATUS_LABEL_MAP[status] ?? status);
  };

  if (isLoading) {
    return (
      <Stack alignItems="center" justifyContent="center" sx={{ py: 8 }} spacing={1.5}>
        <CircularProgress size={28} />
        <Typography variant="body2" color="text.secondary">
          {t('jobDetail.moderation.loading', 'Đang tải lịch sử duyệt...')}
        </Typography>
      </Stack>
    );
  }

  if (isError) {
    return <DataErrorState message={t('hr.jobDetail.moderationLoadError', 'Không thể tải lịch sử kiểm duyệt.')} sx={{ p: 0 }} />;
  }

  const logs = data?.logs ?? [];

  if (logs.length === 0) {
    return (
      <Paper elevation={0} sx={{ p: 3, borderRadius: 2.5, border: '1px dashed', borderColor: 'divider' }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <HistoryEdu color="action" />
          <Typography variant="body2" color="text.secondary">
            {t('jobDetail.moderation.empty', 'Chưa có lịch sử kiểm duyệt cho công việc này.')}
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
                {formatDateTimeSafe(log.createdAt, { fallback: t('common.none', 'Không có') })}
              </Typography>
            </Stack>

            {log.reason && (
              <Typography variant="body2" color="text.secondary">
                {t('jobDetail.moderation.reasonLabel', 'Lý do: ')}{log.reason}
              </Typography>
            )}

            {(log.actorEmail ?? log.actorAccountId) && (
              <Typography variant="caption" color="text.disabled">
                {t('jobDetail.moderation.actorLabel', 'Tài khoản thao tác: ')}{log.actorEmail ?? log.actorAccountId}
              </Typography>
            )}
          </Stack>
        </Paper>
      ))}
    </Stack>
  );
};

export default JobModerationLogsPanel;
