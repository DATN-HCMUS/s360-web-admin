import { AutoAwesome, Refresh } from '@mui/icons-material';
import { Alert, Box, Button, Chip, Paper, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import type { HrJobDetail, HrJobAiSummaryStatus } from '../model/types';

interface JobAiSummaryPanelProps {
  job: HrJobDetail;
  onRegenerate: () => void;
  isRegenerating?: boolean;
}

const STATUS_META: Record<HrJobAiSummaryStatus, { label: string; color: 'default' | 'info' | 'success' | 'warning' | 'error' }> = {
  not_generated: { label: 'Chưa tạo', color: 'default' },
  queued: { label: 'Đang chờ', color: 'info' },
  generating: { label: 'Đang tạo', color: 'warning' },
  success: { label: 'Sẵn sàng', color: 'success' },
  failed: { label: 'Lỗi', color: 'error' }
};

const normalizeStatus = (status?: string): HrJobAiSummaryStatus => {
  if (status === 'queued' || status === 'generating' || status === 'success' || status === 'failed') {
    return status;
  }
  return 'not_generated';
};

export default function JobAiSummaryPanel({ job, onRegenerate, isRegenerating = false }: JobAiSummaryPanelProps) {
  const { t } = useTranslation();
  const status = normalizeStatus(job.aiSummaryStatus);
  const meta = STATUS_META[status];
  const highlight = job.aiSummary?.highlight?.trim();
  const bullets = job.aiSummary?.bullets ?? [];

  return (
    <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
      <Stack spacing={2}>
        <Stack direction="row" spacing={1.5} alignItems="center" justifyContent="space-between">
          <Stack direction="row" spacing={1} alignItems="center">
            <Box sx={{ color: 'primary.main', display: 'flex' }}>
              <AutoAwesome fontSize="small" />
            </Box>
            <Typography variant="h5" fontWeight={700}>
              {t('hr.jobDetail.aiSummaryTitle', 'Tóm tắt AI cho công việc')}
            </Typography>
            <Chip size="small" color={meta.color} label={t('hr.jobDetail.aiStatus.' + status, meta.label)} />
          </Stack>

          <Button
            size="small"
            variant="outlined"
            startIcon={<Refresh />}
            onClick={onRegenerate}
            disabled={isRegenerating || status === 'generating'}
            sx={{ textTransform: 'none' }}
          >
            {isRegenerating ? t('hr.jobDetail.aiRegenerating', 'Đang gửi...') : t('hr.jobDetail.aiRegenerate', 'Tạo lại')}
          </Button>
        </Stack>

        {highlight ? (
          <Alert severity="info" icon={<AutoAwesome fontSize="inherit" />} sx={{ borderRadius: 2 }}>
            <Typography variant="body2" fontWeight={600}>
              {t('hr.jobDetail.aiHighlight', 'Điểm nổi bật AI')}: {highlight}
            </Typography>
          </Alert>
        ) : null}

        {bullets.length > 0 ? (
          <Stack component="ul" spacing={1} sx={{ m: 0, pl: 2.5 }}>
            {bullets.map((bullet, index) => (
              <Typography key={`${index}-${bullet}`} component="li" variant="body2" color="text.primary" sx={{ lineHeight: 1.7 }}>
                {bullet}
              </Typography>
            ))}
          </Stack>
        ) : (
          <Typography variant="body2" color="text.secondary">
            {t('hr.jobDetail.aiEmpty', 'Chưa có tóm tắt AI cho tin này.')}
          </Typography>
        )}

        {job.aiSummary?.mustHaveSkills?.length ? (
          <Stack direction="row" flexWrap="wrap" gap={1}>
            {job.aiSummary.mustHaveSkills.map((skill) => (
              <Chip key={skill} size="small" label={skill} variant="outlined" />
            ))}
          </Stack>
        ) : null}

        {job.aiSummaryGeneratedAt ? (
          <Typography variant="caption" color="text.secondary">
            {t('hr.jobDetail.aiGeneratedAt', 'Tạo lúc')}: {new Date(job.aiSummaryGeneratedAt).toLocaleString()}
          </Typography>
        ) : null}

        {status === 'failed' && job.aiSummaryError ? (
          <Alert severity="warning" sx={{ borderRadius: 2 }}>
            {job.aiSummaryError}
          </Alert>
        ) : null}
      </Stack>
    </Paper>
  );
}
