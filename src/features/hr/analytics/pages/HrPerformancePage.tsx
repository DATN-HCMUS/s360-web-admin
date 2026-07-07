import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Box, Paper, Stack, Typography, LinearProgress, Skeleton, useColorScheme } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import Grid from '@mui/material/Grid';
import ReactApexChart from 'react-apexcharts';
import PageShell from 'shared/ui/components/PageShell';
import { DataEmptyState } from 'shared/ui/components/DataStates';
import { hrAnalyticsApi } from '../api/hrAnalyticsApi';
import { useTranslation } from 'react-i18next';

const HrPerformancePage = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const { mode, systemMode } = useColorScheme();
  const isDark = mode === 'dark' || (mode === 'system' && systemMode === 'dark');
  const { data, isLoading } = useQuery({
    queryKey: ['hr-analytics', 'performance'],
    queryFn: () => hrAnalyticsApi.getPerformance({})
  });

  const memberSeries = useMemo(
    () => [
      {
        name: t('hr.performance.hrActivity', 'HR Activity'),
        data: (data?.hrActivityByMember ?? []).map((item) => item.activityCount)
      }
    ],
    [data, t]
  );

  const memberOptions = useMemo(
    () => ({
      chart: {
        type: 'bar' as const,
        toolbar: { show: false },
        background: 'transparent'
      },
      xaxis: {
        categories: (data?.hrActivityByMember ?? []).map((item) => item.displayName)
      },
      yaxis: {},
      grid: {
        borderColor: isDark ? 'rgba(255,255,255,0.1)' : theme.palette.divider
      },
      tooltip: {
        theme: isDark ? 'dark' : 'light'
      },
      plotOptions: {
        bar: {
          borderRadius: 6,
          horizontal: true,
          barHeight: '55%'
        }
      },
      dataLabels: { enabled: false },
      colors: ['#14b8a6']
    }),
    [data, isDark, theme]
  );

  const avgTimeToHireDays = data?.avgTimeToHireDays ?? null;
  const avgTimeToFillDays = data?.avgTimeToFillDays ?? null;
  const totalHrActivityCount = data?.totalHrActivityCount ?? 0;

  return (
    <PageShell eyebrow={t('hr.analytics.funnel.eyebrow')} title={t('hr.sidebar.hrPerformance')} subtitle={t('hr.performance.subtitle')}>
      {isLoading && <LinearProgress sx={{ mb: 2 }} />}

      <Grid container spacing={2.5} sx={{ mb: 2.5 }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 2.5, borderRadius: 3, height: '100%' }}>
            <Typography variant="body2" sx={{ color: isDark ? '#ffffff' : 'text.secondary', fontWeight: isDark ? 500 : 400 }}>
              {t('hr.performance.avgTimeToHire', 'Thời gian trung bình để tuyển dụng')}
            </Typography>
            <Typography variant="caption" sx={{ color: isDark ? 'rgba(255,255,255,0.7)' : 'text.secondary', display: 'block', mb: 1.5 }}>
              {t('hr.performance.avgTimeToHireDesc', 'Từ khi ứng viên nộp đơn đến khi chấp nhận offer')}
            </Typography>
            <Typography variant="h4" fontWeight={700}>
              {isLoading ? (
                <Skeleton width={80} />
              ) : avgTimeToHireDays != null ? (
                `${avgTimeToHireDays} ${t('common.days', 'ngày')}`
              ) : (
                t('common.notAvailable', 'N/A')
              )}
            </Typography>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 2.5, borderRadius: 3, height: '100%' }}>
            <Typography variant="body2" sx={{ color: isDark ? '#ffffff' : 'text.secondary', fontWeight: isDark ? 500 : 400 }}>
              {t('hr.performance.avgTimeToFill', 'Thời gian trung bình để điền vị trí')}
            </Typography>
            <Typography variant="caption" sx={{ color: isDark ? 'rgba(255,255,255,0.7)' : 'text.secondary', display: 'block', mb: 1.5 }}>
              {t('hr.performance.avgTimeToFillDesc', 'Từ khi được tạo đến khi ứng viên chấp nhận offer cho vị trí đó')}
            </Typography>
            <Typography variant="h4" fontWeight={700}>
              {isLoading ? (
                <Skeleton width={80} />
              ) : avgTimeToFillDays != null ? (
                `${avgTimeToFillDays} ${t('common.days', 'ngày')}`
              ) : (
                t('common.notAvailable', 'N/A')
              )}
            </Typography>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 2.5, borderRadius: 3, height: '100%' }}>
            <Typography variant="body2" sx={{ color: isDark ? '#ffffff' : 'text.secondary', fontWeight: isDark ? 500 : 400 }}>
              {t('hr.performance.totalHrActivity', 'Tổng hoạt động HR')}
            </Typography>
            <Typography variant="caption" sx={{ color: isDark ? 'rgba(255,255,255,0.7)' : 'text.secondary', display: 'block', mb: 1.5 }}>
              {t('hr.performance.totalHrActivityDesc', 'Phỏng vấn, liên hệ ứng viên, đăng tin, v.v.')}
            </Typography>
            <Typography variant="h4" fontWeight={700}>
              {isLoading ? <Skeleton width={60} /> : totalHrActivityCount}
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      <Paper sx={{ p: 2.5, borderRadius: 3 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
          <Typography variant="h6" fontWeight={700}>
            {t('hr.performance.activityByMember', 'Hoạt động theo thành viên HR')}
          </Typography>
        </Stack>
        {!data?.hrActivityByMember || data.hrActivityByMember.length === 0 ? (
          <DataEmptyState title={t('hr.performance.noActivity', 'Chưa có dữ liệu hoạt động HR')} sx={{ py: 6 }} />
        ) : (
          <Box
            sx={{
              height: Math.max(280, (data?.hrActivityByMember?.length ?? 1) * 62),
              '& .apexcharts-text': {
                fill: isDark ? '#ffffff !important' : theme.palette.text.secondary
              }
            }}
          >
            <ReactApexChart
              type="bar"
              options={memberOptions}
              series={memberSeries}
              height={Math.max(280, (data?.hrActivityByMember?.length ?? 1) * 62)}
            />
          </Box>
        )}
      </Paper>
    </PageShell>
  );
};

export default HrPerformancePage;
