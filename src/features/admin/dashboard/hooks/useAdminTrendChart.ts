import { useMemo } from 'react';
import { useTheme } from '@mui/material/styles';
import { useQuery } from '@tanstack/react-query';
import apiClient from 'shared/api/client';

export interface MonthlyTrendsResponse {
  categories: string[];
  jobs: number[];
  applications: number[];
}

export function useAdminTrendChart() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const { data: trendsData } = useQuery<MonthlyTrendsResponse>({
    queryKey: ['admin', 'dashboard', 'trends'],
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: MonthlyTrendsResponse }>(
        '/admin/dashboard/trends'
      );
      return data.data;
    },
    staleTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
    retry: 1,
  });

  const trendOptions = useMemo(
    () => ({
      chart: { toolbar: { show: false }, zoom: { enabled: false }, background: 'transparent' },
      stroke: { width: 3, curve: 'smooth' as const },
      markers: { size: 4, hover: { size: 6 } },
      xaxis: {
        categories: trendsData?.categories ?? [],
        labels: { style: { colors: theme.palette.text.secondary, fontSize: '11px' } },
        axisBorder: { show: false },
        axisTicks: { show: false },
      },
      yaxis: [
        {
          seriesName: 'Tin tuyển dụng',
          labels: { style: { colors: theme.palette.primary.main } },
          title: { text: 'Tin đăng', style: { color: theme.palette.primary.main } },
        },
        {
          seriesName: 'Lượt ứng tuyển',
          opposite: true,
          labels: { style: { colors: theme.palette.success.main } },
          title: { text: 'Ứng tuyển', style: { color: theme.palette.success.main } },
        },
      ],
      grid: { borderColor: theme.palette.divider, strokeDashArray: 3 },
      theme: { mode: (isDark ? 'dark' : 'light') as 'dark' | 'light' },
      tooltip: { shared: true, intersect: false },
      legend: { show: false },
      fill: { type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: 0.3, opacityTo: 0.05 } },
      colors: [theme.palette.primary.main, theme.palette.success.main],
    }),
    [trendsData, theme, isDark],
  );

  const trendSeries = useMemo(
    () => [
      {
        name: 'Tin tuyển dụng',
        type: 'area',
        data: trendsData?.jobs ?? [],
      },
      {
        name: 'Lượt ứng tuyển',
        type: 'area',
        data: trendsData?.applications ?? [],
      },
    ],
    [trendsData],
  );

  return { trendOptions, trendSeries, isLoading: !trendsData };
}