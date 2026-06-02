import { Box, Button, Chip, LinearProgress, Paper, Skeleton, Stack, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { ArrowForward, Insights, Visibility } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { DataEmptyState, DataErrorState } from 'shared/ui/components/DataStates';
import { parseApiError } from 'shared/api/error';

export interface TopViewedJobItem {
  id: string;
  title: string;
  views: number;
  isMock?: boolean;
}

interface TopViewedJobsPanelProps {
  jobs: TopViewedJobItem[];
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRefetch: () => void;
  isMockData?: boolean;
}

const TopViewedJobsPanel = ({ jobs, isLoading, isError, error, onRefetch, isMockData = false }: TopViewedJobsPanelProps) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const navigate = useNavigate();

  const maxViews = jobs[0]?.views ?? 1;

  return (
    <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', mt: 3 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 3 }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box
            sx={{
              p: 1,
              borderRadius: 2,
              bgcolor: alpha(theme.palette.info.main, 0.14),
              color: 'info.main',
              display: 'inline-flex'
            }}
          >
            <Insights fontSize="small" />
          </Box>
          <Box>
            <Typography variant="h5" fontWeight={700}>
              {t('hr.dashboard.topViews.title', 'Top 10 job theo lượt xem')}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {t('hr.dashboard.topViews.subtitle', 'Theo dõi mức độ quan tâm của ứng viên theo từng tin đăng')}
            </Typography>
          </Box>
        </Stack>
        <Stack direction="row" spacing={1} alignItems="center">
          {isMockData && (
            <Chip
              size="small"
              label={t('hr.dashboard.topViews.mockBadge', 'Mock data')}
              color="warning"
              variant="outlined"
              sx={{ height: 24, fontSize: '0.7rem' }}
            />
          )}
          <Chip
            size="small"
            icon={<Visibility sx={{ fontSize: '14px !important' }} />}
            label={t('hr.dashboard.topViews.monthlyUpdate', 'Cập nhật hằng tháng')}
            variant="outlined"
            sx={{ height: 24, fontSize: '0.7rem' }}
          />
          <Button
            size="small"
            endIcon={<ArrowForward />}
            onClick={() => navigate('/hr/jobs')}
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            {t('hr.dashboard.topViews.viewAll', 'Xem tất cả')}
          </Button>
        </Stack>
      </Stack>

      {isLoading ? (
        <Stack spacing={2}>
          {[...Array(6)].map((_, idx) => (
            <Box key={idx}>
              <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                <Skeleton variant="text" width="55%" height={16} />
                <Skeleton variant="text" width={80} height={16} />
              </Stack>
              <Skeleton variant="rounded" width="100%" height={8} sx={{ borderRadius: 4 }} />
            </Box>
          ))}
        </Stack>
      ) : isError ? (
        <DataErrorState
          message={parseApiError(error, t('hr.dashboard.topViews.error', 'Không thể tải danh sách top job theo lượt xem.')).message}
          action={<Button color="inherit" size="small" onClick={onRefetch}>{t('hr.dashboard.retry', 'Thử lại')}</Button>}
          sx={{ p: 0 }}
        />
      ) : jobs.length === 0 ? (
        <DataEmptyState
          title={t('hr.dashboard.topViews.emptyTitle', 'Chưa có dữ liệu lượt xem')}
          message={t('hr.dashboard.topViews.emptyMessage', 'Dữ liệu sẽ xuất hiện khi tin đăng có lượt truy cập.')}
          icon={<Visibility fontSize="small" />}
          sx={{ py: 5 }}
        />
      ) : (
        <Stack spacing={1.8}>
          {jobs.map((job, index) => {
            const pct = Math.max(5, Math.round((job.views / maxViews) * 100));

            return (
              <Box key={job.id}>
                <Stack direction="row" justifyContent="space-between" spacing={1} sx={{ mb: 0.65 }}>
                  <Stack direction="row" spacing={1} sx={{ minWidth: 0, flex: 1 }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={700}>
                      #{index + 1}
                    </Typography>
                    <Typography
                      variant="caption"
                      fontWeight={600}
                      sx={{ cursor: 'pointer' }}
                      noWrap
                      onClick={() => navigate(job.isMock ? '/hr/jobs' : `/hr/jobs/${job.id}`)}
                    >
                      {job.title}
                    </Typography>
                  </Stack>
                  <Typography variant="caption" fontWeight={700} color="info.main">
                    {t('hr.dashboard.topViews.viewCount', '{{count}} lượt xem', { count: job.views })}
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={pct}
                  sx={{
                    height: 7,
                    borderRadius: 4,
                    bgcolor: alpha(theme.palette.info.main, 0.12),
                    '& .MuiLinearProgress-bar': {
                      bgcolor: theme.palette.info.main,
                      borderRadius: 4
                    }
                  }}
                />
              </Box>
            );
          })}
        </Stack>
      )}
    </Paper>
  );
};

export default TopViewedJobsPanel;
