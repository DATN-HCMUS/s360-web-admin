/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import MainCard from 'components/cards/MainCard';
import Chart from 'react-apexcharts';
import type { ApexOptions } from 'apexcharts';
import useCareerTrends from '../hooks/useCareerTrends';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';

const defaultOptions = (categories: string[], themeMode: 'light' | 'dark', palette: any): ApexOptions => ({
  chart: { toolbar: { show: false }, zoom: { enabled: false } },
  stroke: { width: 3, curve: 'smooth' as const },
  markers: { size: 4 },
  xaxis: { categories, labels: { rotate: -45, style: { colors: undefined } } },
  dataLabels: { enabled: false },
  tooltip: { theme: themeMode },
  colors: [palette.primary.main],
  grid: { borderColor: themeMode === 'dark' ? '#2b2b2b' : '#f1f1f1' }
});

export default function CareerTrendsChart({ metric = 'applications' }: { metric?: string }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const { data, isLoading } = useCareerTrends(metric);

  if (isLoading) {
    return (
      <MainCard title={t('admin.career.careerTrends')} darkTitle>
        <Typography>Loading...</Typography>
      </MainCard>
    );
  }

  const categories = (data || []).map((d) => d.period);
  const series = [
    {
      name: metric,
      data: (data || []).map((d) => d.value)
    }
  ];

  const options = defaultOptions(categories, theme.palette.mode as any, theme.palette);

  return (
    <MainCard title={t('admin.career.careerTrends')} darkTitle>
      <Box sx={{ p: 2 }}>
        <Chart options={options} series={series} type="area" height={420} />
      </Box>
    </MainCard>
  );
}
