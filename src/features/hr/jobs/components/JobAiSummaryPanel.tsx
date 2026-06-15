import { AutoAwesome, Refresh } from '@mui/icons-material';
import { Alert, Box, Button, CircularProgress, Paper, Stack, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';
import { parseApiError } from 'shared/api/error';
import { notifyError, notifySuccess } from 'utils/notification';
import { useRegenerateJobAiSummaryMutation } from '../hooks/useJobMutations';
import type { HrJobAiSummaryContent, HrJobDetail } from '../model/types';

interface JobAiSummaryPanelProps {
  job: HrJobDetail;
}

const normalizeLocale = (language?: string) => (language || 'vi').split('-')[0].toLowerCase();

const getLocalizedSummary = (job: HrJobDetail, language?: string): HrJobAiSummaryContent | null => {
  const summary = job.aiSummary;
  if (!summary) return null;
  const locale = normalizeLocale(language);
  return summary.translations?.[locale] ?? summary.translations?.vi ?? summary.translations?.en ?? summary;
};

export default function JobAiSummaryPanel({ job }: JobAiSummaryPanelProps) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const regenerateMutation = useRegenerateJobAiSummaryMutation();
  const summary = getLocalizedSummary(job, i18n.language);
  const keyPoints = summary?.keyPoints?.length ? summary.keyPoints : summary?.bullets;
  const status = job.aiSummaryStatus ?? 'not_generated';
  const isGenerating = regenerateMutation.isPending || status === 'queued' || status === 'generating';

  const handleRegenerate = () => {
    regenerateMutation.mutate(job.id, {
      onSuccess: () => notifySuccess(t('hr.jobDetail.aiQueued', 'AI summary has been queued.')),
      onError: (error) => notifyError(parseApiError(error, t('hr.jobDetail.aiQueueError', 'Unable to queue AI summary.')).message)
    });
  };

  return (
    <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
      <Stack spacing={2}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          justifyContent="space-between"
        >
          <Stack direction="row" spacing={1} alignItems="center">
            <Box sx={{ color: 'primary.main' }}>
              <AutoAwesome fontSize="small" />
            </Box>
            <Typography variant="h5" fontWeight={700}>
              {t('hr.jobDetail.aiSummaryTitle', 'AI job summary')}
            </Typography>
          </Stack>

          <Button
            size="small"
            variant="outlined"
            startIcon={isGenerating ? <CircularProgress size={16} /> : <Refresh />}
            onClick={handleRegenerate}
            disabled={isGenerating}
            sx={{ textTransform: 'none' }}
          >
            {isGenerating ? t('hr.jobDetail.aiRegenerating', 'Generating...') : t('hr.jobDetail.aiRegenerate', 'Regenerate')}
          </Button>
        </Stack>

        {job.aiSummaryError && status === 'failed' ? <Alert severity="error">{job.aiSummaryError}</Alert> : null}

        {summary ? (
          <Stack spacing={2}>
            {summary.highlight ? (
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  bgcolor: alpha(theme.palette.primary.main, 0.08),
                  color: 'primary.main',
                  fontWeight: 700
                }}
              >
                {summary.highlight}
              </Box>
            ) : null}

            {summary.summary ? (
              <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                {summary.summary}
              </Typography>
            ) : null}

            {keyPoints?.length ? (
              <Stack component="ul" spacing={0.75} sx={{ m: 0, pl: 2.25 }}>
                {keyPoints.slice(0, 4).map((item) => (
                  <Typography component="li" key={item} variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                    {item}
                  </Typography>
                ))}
              </Stack>
            ) : null}
          </Stack>
        ) : (
          <Typography variant="body2" color="text.secondary">
            {t('hr.jobDetail.aiEmpty', 'No AI summary has been generated yet.')}
          </Typography>
        )}

        {job.aiSummaryGeneratedAt ? (
          <Typography variant="caption" color="text.secondary">
            {t('hr.jobDetail.aiGeneratedAt', 'Generated at')}: {new Date(job.aiSummaryGeneratedAt).toLocaleString()}
          </Typography>
        ) : null}
      </Stack>
    </Paper>
  );
}
