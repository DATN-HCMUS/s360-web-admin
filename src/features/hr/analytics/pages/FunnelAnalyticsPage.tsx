import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import {
  Box,
  Paper,
  Stack,
  Typography,
  LinearProgress,
  SelectChangeEvent,
  Select,
} from '@mui/material';
import Grid from '@mui/material/Grid';
import ReactApexChart from 'react-apexcharts';
import PageShell from 'shared/ui/components/PageShell';
import { hrAnalyticsApi } from '../api/hrAnalyticsApi';
import FunnelSankeyChart from '../components/FunnelSankeyChart';

const FunnelAnalyticsPage = () => {
  const { t } = useTranslation();
  const { data, isLoading } = useQuery({
    queryKey: ['hr-analytics', 'funnel'],
    queryFn: () => hrAnalyticsApi.getFunnel({}),
  });

  const stages = data?.funnel ?? [];
  const mockStages = [
    { stage: 'Applied', count: 120, conversionRate: 100, dropOff: 0 },
    { stage: 'Waiting', count: 90, conversionRate: 75, dropOff: 25 },   
    { stage: 'Passed CV', count: 60, conversionRate: 66.67, dropOff: 30 },
    { stage: 'Interview', count: 30, conversionRate: 50, dropOff: 30 },
    { stage: 'Offer', count: 20, conversionRate: 66.67, dropOff: 10 },
    { stage: 'Offer Accepted', count: 15, conversionRate: 75, dropOff: 5 },
  ];

  const chartOptions = useMemo(
    () => ({
      chart: { type: 'bar' as const, toolbar: { show: false } },
      xaxis: {
        categories: stages.map((s) => s.stage),
      },
      plotOptions: {
        bar: {
          borderRadius: 6,
          columnWidth: '58%',
        },
      },
      dataLabels: { enabled: false },
      colors: ['#0ea5e9'],
      yaxis: {
        labels: {
          formatter: (v: number) => Math.round(v).toString(),
        },
      },
    }),
    [stages],
  );

  const chartSeries = useMemo(
    () => [
      {
        name: t('hr.analytics.funnel.applicationsSeries', 'Applications'),
        data: stages.map((s) => s.count),
      },
    ],
    [stages, t],
  );

  return (
    <PageShell
      eyebrow={t('hr.analytics.funnel.eyebrow', 'Phân tích HR')}
      title={t('hr.analytics.funnel.title', 'Phễu tuyển dụng')}
      subtitle={t('hr.analytics.funnel.subtitle', 'Lượng ứng tuyển qua từng giai đoạn')}
    >
      {isLoading && <LinearProgress sx={{ mb: 2 }} />}

      <Grid container spacing={2.5} sx={{ mb: 2.5 }}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Paper sx={{ p: 2.5, borderRadius: 3 }}>
            <Typography variant="body2" color="text.secondary">
              {t('hr.analytics.funnel.totalApplications', 'Tổng số ứng tuyển')}
            </Typography>
            <Typography variant="h4" fontWeight={700}>
              {data?.totalApplications ?? 0}
            </Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Paper sx={{ p: 2.5, borderRadius: 3 }}>
            <Typography variant="body2" color="text.secondary">
              {t('hr.analytics.funnel.overallConversion', 'Tỷ lệ chuyển đổi tổng thể (Applied / Offer Accepted)')}
            </Typography>
            <Typography variant="h4" fontWeight={700}>
              {data?.overallConversionRate != null
                ? `${data.overallConversionRate.toFixed(2)}%`
                : t('common.notAvailable', 'N/A')}
            </Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
            <Paper sx={{ p: 2.5, borderRadius: 3 }}>
                <Typography variant="body2" color="text.secondary">
                  {t('hr.analytics.funnel.timeRange', 'Lựa chọn thời gian')}
                </Typography>
                <Select fullWidth size="small" defaultValue="last_30_days">
                    <option value="last_7_days">{t('hr.analytics.funnel.last7Days', '7 ngày qua')}</option>
                    <option value="last_30_days">{t('hr.analytics.funnel.last30Days', '30 ngày qua')}</option>
                    <option value="last_90_days">{t('hr.analytics.funnel.last90Days', '90 ngày qua')}</option>
                    <option value="last_180_days">{t('hr.analytics.funnel.last180Days', '180 ngày qua')}</option>
                    <option value="last_365_days">{t('hr.analytics.funnel.last365Days', '365 ngày qua')}</option>
                </Select>
            </Paper>
        </Grid>
      </Grid>

      <Paper sx={{ p: 2.5, borderRadius: 3, mb: 2.5 }}>
        <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
            {t('hr.analytics.funnel.volumeByStage', 'Lượng ứng tuyển theo giai đoạn')}
        </Typography>
        <Box sx={{ height: 360 }}>
          <ReactApexChart
            type="bar"
            options={chartOptions}
            series={chartSeries}
            height={360}
          />
        </Box>
      </Paper>

      <Paper sx={{ p: 2.5, borderRadius: 3 }}>
        <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
          {t('hr.analytics.funnel.detailConversion', 'Chi tiết tỷ lệ chuyển đổi theo giai đoạn')}
        </Typography>
        <FunnelSankeyChart stages={mockStages} />
      </Paper>
    </PageShell>
  );
};

export default FunnelAnalyticsPage;
