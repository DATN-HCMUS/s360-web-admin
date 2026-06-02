import { useMemo } from 'react';
import { useTheme } from '@mui/material/styles';
import { MONTHLY_TRENDS } from '../constants/dashboardData';

export function useAdminTrendChart() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const trendOptions = useMemo(
    () => ({
      chart: { toolbar: { show: false }, zoom: { enabled: false }, background: 'transparent' },
      stroke: { width: 3, curve: 'smooth' as const },
      markers: { size: 4, hover: { size: 6 } },
      xaxis: {
        categories: MONTHLY_TRENDS.categories,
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
      dataLabels: { enabled: false },
      tooltip: { theme: isDark ? 'dark' : 'light' },
      colors: [theme.palette.primary.main, theme.palette.success.main],
      fill: {
        type: 'gradient',
        gradient: { shadeIntensity: 0.4, opacityFrom: 0.4, opacityTo: 0.05, stops: [0, 100] },
      },
      grid: { borderColor: isDark ? '#2a2a2a' : '#f0f0f0', strokeDashArray: 4 },
    }),
    [theme, isDark]
  );

  const trendSeries = useMemo(
    () => [
      {
        name: 'Tin tuyển dụng',
        data: MONTHLY_TRENDS.jobs,
      },
      {
        name: 'Lượt ứng tuyển',
        data: MONTHLY_TRENDS.applications,
      },
    ],
    []
  );

  return { trendOptions, trendSeries };
}
