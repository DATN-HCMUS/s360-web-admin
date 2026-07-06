import { useMemo } from 'react';
import { useTheme } from '@mui/material/styles';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import apiClient from 'shared/api/client';

export interface MonthlyTrendsResponse {
  categories: string[];
  jobs: number[];
  applications: number[];
}

export function useAdminTrendChart() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const { data: trendsData, isLoading } = useQuery<MonthlyTrendsResponse>({
    queryKey: ['admin', 'dashboard', 'trends'],
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: any }>('/admin/dashboard/trends');
      const raw = data.data || {};
      return {
        categories: raw.categories ?? [],
        jobs: raw.jobs ?? [],
        applications: raw.applications ?? []
      };
    },
    staleTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
    retry: 1
  });

  const trendOptions = useMemo(
    () => ({
      chart: { toolbar: { show: false }, zoom: { enabled: false }, background: 'transparent' },
      stroke: { width: 3, curve: 'smooth' as const },
      markers: { size: 4, hover: { size: 6 } },
      xaxis: {
        categories: trendsData?.categories ?? [],
        labels: {
          style: {
            colors: Array((trendsData?.categories ?? []).length || 12).fill(isDark ? '#ffffff' : theme.palette.text.secondary),
            fontSize: '11px',
            fontWeight: isDark ? 700 : 400
          }
        },
        axisBorder: { show: false },
        axisTicks: { show: false }
      },
      yaxis: [
        {
          seriesName: t('admin.dashboard.jobsSeries', 'Tin tuyển dụng'),
          labels: { style: { colors: theme.palette.primary.main } },
          title: { text: t('admin.dashboard.jobsAxis', 'Tin đăng'), style: { color: theme.palette.primary.main } }
        },
        {
          seriesName: t('admin.dashboard.appsSeries', 'Lượt ứng tuyển'),
          opposite: true,
          labels: { style: { colors: theme.palette.success.main } },
          title: { text: t('admin.dashboard.appsAxis', 'Ứng tuyển'), style: { color: theme.palette.success.main } }
        }
      ],
      grid: { borderColor: theme.palette.divider, strokeDashArray: 3 },
      theme: { mode: (isDark ? 'dark' : 'light') as 'dark' | 'light' },
      tooltip: {
        shared: true,
        intersect: false,
        theme: isDark ? 'dark' : 'light',
        style: { fontSize: '12px', fontFamily: theme.typography.fontFamily }
      },
      legend: { show: false },
      fill: { type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: 0.3, opacityTo: 0.05 } },
      colors: [theme.palette.primary.main, theme.palette.success.main]
    }),
    [trendsData, theme, isDark, t]
  );

  const trendSeries = useMemo(
    () => [
      {
        name: t('admin.dashboard.jobsSeries', 'Tin tuyển dụng'),
        type: 'area',
        data: trendsData?.jobs ?? []
      },
      {
        name: t('admin.dashboard.appsSeries', 'Lượt ứng tuyển'),
        type: 'area',
        data: trendsData?.applications ?? []
      }
    ],
    [trendsData, t]
  );

  return { trendOptions, trendSeries, isLoading };
}
