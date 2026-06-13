import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Box,
  Paper,
  Stack,
  Typography,
  LinearProgress,
  Skeleton,
} from '@mui/material';
import Grid from '@mui/material/Grid';
import ReactApexChart from 'react-apexcharts';
import PageShell from 'shared/ui/components/PageShell';
import { hrAnalyticsApi } from '../api/hrAnalyticsApi';
import { useTranslation } from 'react-i18next';

const HrPerformancePage = () => {
  const { t } = useTranslation();
  const { data, isLoading } = useQuery({
    queryKey: ['hr-analytics', 'performance'],
    queryFn: () => hrAnalyticsApi.getPerformance({}),
  });

  const memberSeries = useMemo(
    () => [
      {
        name: t('hr.performance.hrActivity', 'HR Activity'),
        data: (data?.hrActivityByMember ?? []).map((item) => item.activityCount),
      },
    ],
    [data, t],
  );

  const memberOptions = useMemo(
    () => ({
      chart: { type: 'bar' as const, toolbar: { show: false } },
      xaxis: {
        categories: (data?.hrActivityByMember ?? []).map((item) => item.displayName),
      },
      plotOptions: {
        bar: {
          borderRadius: 6,
          horizontal: true,
          barHeight: '55%',
        },
      },
      dataLabels: { enabled: false },
      colors: ['#14b8a6'],
    }),
    [data],
  );

  const avgTimeToHireDays = data?.avgTimeToHireDays ?? null;
  const avgTimeToFillDays = data?.avgTimeToFillDays ?? null;
  const totalHrActivityCount = data?.totalHrActivityCount ?? 0;

  return (
    <PageShell
      eyebrow={t("hr.analytics.funnel.eyebrow")}
      title={t("hr.sidebar.hrPerformance")}
      subtitle={t("hr.performance.subtitle")}
    >
      {isLoading && <LinearProgress sx={{ mb: 2 }} />}

      <Grid container spacing={2.5} sx={{ mb: 2.5 }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 2.5, borderRadius: 3 }}>
            <Typography variant="body2" color="text.secondary">
              {t('hr.performance.avgTimeToHire', 'Thời gian trung bình để tuyển dụng')}
            </Typography>
            <Typography variant="caption" color="text.secondary">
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
          <Paper sx={{ p: 2.5, borderRadius: 3 }}>
            <Typography variant="body2" color="text.secondary">
              {t('hr.performance.avgTimeToFill', 'Thời gian trung bình để điền vị trí')}
            </Typography>
            <Typography variant="caption" color="text.secondary">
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
          <Paper sx={{ p: 2.5, borderRadius: 3 }}>
            <Typography variant="body2" color="text.secondary">
              {t('hr.performance.totalHrActivity', 'Tổng hoạt động HR')}
            </Typography>
            <Typography variant="caption" color="text.secondary">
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
        <Box sx={{ height: Math.max(280, (data?.hrActivityByMember?.length ?? 1) * 62) }}>
          <ReactApexChart
            type="bar"
            options={memberOptions}
            series={memberSeries}
            height={Math.max(280, (data?.hrActivityByMember?.length ?? 1) * 62)}
          />
        </Box>
      </Paper>
    </PageShell>
  );
};

export default HrPerformancePage;