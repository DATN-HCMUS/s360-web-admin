import React from 'react';
import type { ApexOptions } from 'apexcharts';
import MainCard from 'components/cards/MainCard';
import Chart from 'react-apexcharts';
import useCareerTrends from '../hooks/useCareerTrends';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTheme, type Theme } from '@mui/material/styles';

const defaultOptions = (categories: string[], themeMode: 'light' | 'dark', palette: Theme['palette']): ApexOptions => ({
  chart: { toolbar: { show: false }, zoom: { enabled: false } },
  stroke: { width: 3, curve: 'smooth' },
  markers: { size: 4 },
  xaxis: { categories, labels: { rotate: -45, style: { colors: undefined } } },
  dataLabels: { enabled: false },
  tooltip: { theme: themeMode },
  colors: [palette.primary.main],
  grid: { borderColor: themeMode === 'dark' ? '#2b2b2b' : '#f1f1f1' }
});

export default function CareerTrendsChart({ metric = 'applications' }: { metric?: string }) {
  const theme = useTheme();
  const { data, isLoading } = useCareerTrends(metric);

  if (isLoading) {
    return (
      <MainCard title="Career Trends" darkTitle>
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

  const options = defaultOptions(categories, theme.palette.mode as 'light' | 'dark', theme.palette);

  return (
    <MainCard title="Career Trends" darkTitle>
      <Box sx={{ p: 2 }}>
        <Chart options={options} series={series} type="area" height={420} />
      </Box>
    </MainCard>
  );
}
