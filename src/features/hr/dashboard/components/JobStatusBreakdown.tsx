import { Box, Button, LinearProgress, Paper, Skeleton, Stack, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { Add, WorkOutline } from '@mui/icons-material';
import ReactApexChart from 'react-apexcharts';
import { useNavigate } from 'react-router-dom';
import { useMemo } from 'react';
import { DataEmptyState, DataErrorState } from 'shared/ui/components/DataStates';
import { parseApiError } from 'shared/api/error';
import { STATUS_CONFIG } from '../model/dashboardConstants';
import { useTranslation } from 'react-i18next';

interface StatusCounts {
  active: number;
  pending: number;
  expired: number;
  draft: number;
  all: number;
}

interface JobStatusBreakdownProps {
  statusCounts?: StatusCounts;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRefetch: () => void;
}

const JobStatusBreakdown = ({ statusCounts, isLoading, isError, error, onRefetch }: JobStatusBreakdownProps) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const navigate = useNavigate();
  const isDarkMode = theme.palette.mode === 'dark';
  const total = statusCounts?.all ?? 0;

  const statusStyles = useMemo(
    () => ({
      active: { color: theme.palette.success.main, bgColor: alpha(theme.palette.success.main, 0.14) },
      pending: { color: theme.palette.warning.main, bgColor: alpha(theme.palette.warning.main, 0.14) },
      expired: { color: theme.palette.error.main, bgColor: alpha(theme.palette.error.main, 0.14) },
      draft: { color: theme.palette.text.secondary, bgColor: alpha(theme.palette.text.secondary, 0.12) }
    }),
    [theme]
  );

  const donutSeries = useMemo(
    () => [statusCounts?.active ?? 0, statusCounts?.pending ?? 0, statusCounts?.expired ?? 0, statusCounts?.draft ?? 0],
    [statusCounts]
  );

  const statusLabelByKey = useMemo(
    () => ({
      active: 'Đang hoạt động',
      pending: 'Chờ duyệt',
      expired: 'Hết hạn',
      draft: 'Nháp'
    }),
    []
  );

  const donutOptions = useMemo(
    () => ({
      chart: { type: 'donut' as const, background: 'transparent', toolbar: { show: false } },
      labels: [statusLabelByKey.active, statusLabelByKey.pending, statusLabelByKey.expired, statusLabelByKey.draft],
      colors: [statusStyles.active.color, statusStyles.pending.color, statusStyles.expired.color, statusStyles.draft.color],
      legend: {
        show: true,
        position: 'bottom' as const,
        labels: { colors: theme.palette.text.primary },
        fontSize: '13px',
        markers: { size: 8 }
      },
      dataLabels: { enabled: false },
      plotOptions: {
        pie: {
          donut: {
            size: '68%',
            labels: {
              show: true,
              total: {
                show: true,
                label: 'Tổng',
                color: theme.palette.text.secondary,
                fontSize: '13px',
                fontWeight: 500,
                formatter: () => String(total)
              },
              value: { color: theme.palette.text.primary, fontWeight: 700, fontSize: '22px' }
            }
          }
        }
      },
      stroke: { width: 2, colors: [theme.palette.background.paper] },
      tooltip: { theme: isDarkMode ? 'dark' : 'light' }
    }),
    [theme, isDarkMode, total, statusStyles, statusLabelByKey]
  );

  return (
    <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', height: '100%' }}>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 0.5 }}>
        Phân bố trạng thái tin đăng
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Tổng quan tình trạng tất cả tin tuyển dụng
      </Typography>

      {isLoading ? (
        <Stack alignItems="center" spacing={2} sx={{ py: 2 }}>
          <Skeleton variant="circular" width={200} height={200} />
          <Stack spacing={1} sx={{ width: '100%' }}>
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} variant="rounded" height={28} sx={{ borderRadius: 2 }} />
            ))}
          </Stack>
        </Stack>
      ) : isError ? (
        <DataErrorState
          message={parseApiError(error, 'Không thể tải phân bố trạng thái tin đăng.').message}
          action={
            <Button color="inherit" size="small" onClick={onRefetch}>
              Thử lại
            </Button>
          }
          sx={{ p: 0 }}
        />
      ) : total === 0 ? (
        <DataEmptyState
          title={t('hr.dashboard.statusPanel.emptyTitle')}
          message={t('hr.dashboard.statusPanel.emptyMessage')}
          icon={<WorkOutline fontSize="small" />}
          action={
            <Button variant="contained" startIcon={<Add />} size="small" onClick={() => navigate('/hr/jobs')} sx={{ mt: 1 }}>
              Đăng tin đầu tiên
            </Button>
          }
          sx={{ py: 5 }}
        />
      ) : (
        <>
          <ReactApexChart type="donut" series={donutSeries} options={donutOptions} height={260} />
          <Stack spacing={1.5} sx={{ mt: 1 }}>
            {Object.entries(STATUS_CONFIG).map(([key, cfg]) => {
              const count = (statusCounts as unknown as Record<string, number> | undefined)?.[key] ?? 0;
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;
              const statusStyle = statusStyles[key as keyof typeof statusStyles];
              const label = statusLabelByKey[key as keyof typeof statusLabelByKey] ?? cfg.label;
              return (
                <Box key={key}>
                  <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={500}>
                      {label}
                    </Typography>
                    <Typography variant="caption" fontWeight={700} sx={{ color: statusStyle.color }}>
                      {count} ({pct}%)
                    </Typography>
                  </Stack>
                  <LinearProgress
                    variant="determinate"
                    value={pct}
                    sx={{
                      borderRadius: 4,
                      height: 6,
                      bgcolor: alpha(statusStyle.color, 0.15),
                      '& .MuiLinearProgress-bar': { bgcolor: statusStyle.color, borderRadius: 4 }
                    }}
                  />
                </Box>
              );
            })}
          </Stack>
        </>
      )}
    </Paper>
  );
};

export default JobStatusBreakdown;
