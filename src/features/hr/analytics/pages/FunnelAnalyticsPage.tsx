import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { Box, Paper, Typography, LinearProgress, Select, Skeleton, MenuItem, useColorScheme } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import Grid from '@mui/material/Grid';
import ReactApexChart from 'react-apexcharts';
import PageShell from 'shared/ui/components/PageShell';
import { hrAnalyticsApi, AnalyticsFilterParams } from '../api/hrAnalyticsApi';
import FunnelSankeyChart from '../components/FunnelSankeyChart';

const FunnelAnalyticsPage = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const { mode, systemMode } = useColorScheme();
  const resolvedMode = mode === 'system' ? systemMode : mode;
  const isDark = resolvedMode === 'dark';
  const [timeRange, setTimeRange] = useState('last_30_days');

  const timeRangeToFrom = (range: string): AnalyticsFilterParams => {
    const now = new Date();
    let from: Date;
    switch (range) {
      case 'last_7_days':
        from = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'last_90_days':
        from = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      case 'last_180_days':
        from = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
        break;
      case 'last_365_days':
        from = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        break;
      case 'last_30_days':
      default:
        from = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
    }
    return { from: from.toISOString(), to: now.toISOString() };
  };

  const { data, isLoading } = useQuery({
    queryKey: ['hr-analytics', 'funnel', timeRange],
    queryFn: () => hrAnalyticsApi.getFunnel(timeRangeToFrom(timeRange))
  });

  const stages = useMemo(() => data?.funnel ?? [], [data?.funnel]);
  const sankeyStages = stages.length > 0 ? stages : [];

  const chartOptions = useMemo(
    () => ({
      chart: { type: 'bar' as const, toolbar: { show: false }, background: 'transparent' },
      xaxis: {
        categories: stages.map((s) => t(`hr.analytics.funnel.stages.${s.stage}`, s.stage)),
        labels: {
          style: {
            fontFamily: theme.typography.fontFamily
          }
        },
        axisBorder: {
          color: theme.palette.divider
        },
        axisTicks: {
          color: theme.palette.divider
        }
      },
      plotOptions: {
        bar: {
          borderRadius: 6,
          columnWidth: '58%'
        }
      },
      dataLabels: { enabled: false },
      colors: ['#0ea5e9'],
      yaxis: {
        labels: {
          style: {
            fontFamily: theme.typography.fontFamily
          },
          formatter: (v: number) => Math.round(v).toString()
        }
      },
      tooltip: {
        theme: isDark ? 'dark' : 'light'
      },
      grid: {
        borderColor: theme.palette.divider
      }
    }),
    [stages, theme, t, isDark]
  );

  const chartSeries = useMemo(
    () => [
      {
        name: t('hr.analytics.funnel.applicationsSeries', 'Applications'),
        data: stages.map((s) => s.count)
      }
    ],
    [stages, t]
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
          <Paper sx={{ p: 2.5, borderRadius: 3, height: '100%' }}>
            <Typography variant="body2" color="text.secondary">
              {t('hr.analytics.funnel.totalApplications', 'Tổng số ứng tuyển')}
            </Typography>
            <Typography variant="h4" fontWeight={700}>
              {isLoading ? <Skeleton width={60} /> : (data?.totalApplications ?? 0)}
            </Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Paper sx={{ p: 2.5, borderRadius: 3, height: '100%' }}>
            <Typography variant="body2" color="text.secondary">
              {t('hr.analytics.funnel.overallConversion', 'Tỷ lệ chuyển đổi tổng thể (Applied / Offer Accepted)')}
            </Typography>
            <Typography variant="h4" fontWeight={700}>
              {isLoading ? (
                <Skeleton width={80} />
              ) : data?.overallConversionRate != null ? (
                `${data.overallConversionRate.toFixed(2)}%`
              ) : (
                t('common.notAvailable', 'N/A')
              )}
            </Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Paper sx={{ p: 2.5, borderRadius: 3, height: '100%' }}>
            <Typography variant="body2" color="text.secondary">
              {t('hr.analytics.funnel.timeRange', 'Lựa chọn thời gian')}
            </Typography>
            <Select fullWidth size="small" value={timeRange} onChange={(e) => setTimeRange(e.target.value as string)}>
              <MenuItem value="last_7_days">{t('hr.analytics.funnel.last7Days', '7 ngày qua')}</MenuItem>
              <MenuItem value="last_30_days">{t('hr.analytics.funnel.last30Days', '30 ngày qua')}</MenuItem>
              <MenuItem value="last_90_days">{t('hr.analytics.funnel.last90Days', '90 ngày qua')}</MenuItem>
              <MenuItem value="last_180_days">{t('hr.analytics.funnel.last180Days', '180 ngày qua')}</MenuItem>
              <MenuItem value="last_365_days">{t('hr.analytics.funnel.last365Days', '365 ngày qua')}</MenuItem>
            </Select>
          </Paper>
        </Grid>
      </Grid>

      <Paper sx={{ p: 2.5, borderRadius: 3, mb: 2.5 }}>
        <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
          {t('hr.analytics.funnel.volumeByStage', 'Lượng ứng tuyển theo giai đoạn')}
        </Typography>
        <Box sx={{ 
          height: 360,
          '& .apexcharts-text': {
            fill: isDark ? '#ffffff !important' : theme.palette.text.secondary
          }
        }}>
          <ReactApexChart type="bar" options={chartOptions} series={chartSeries} height={360} />
        </Box>
      </Paper>

      <Paper sx={{ p: 2.5, borderRadius: 3 }}>
        <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
          {t('hr.analytics.funnel.detailConversion', 'Chi tiết tỷ lệ chuyển đổi theo giai đoạn')}
        </Typography>
        <FunnelSankeyChart stages={sankeyStages} />
      </Paper>
    </PageShell>
  );
};

export default FunnelAnalyticsPage;
