import React from 'react';
import type { ApexOptions } from 'apexcharts';
import MainCard from 'components/cards/MainCard';
import Chart from 'react-apexcharts';
import type { ApexOptions } from 'apexcharts';
import useCareerDistribution from '../hooks/useCareerDistribution';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';

export default function CareerDistributionChart({ by = 'job_type' }: { by?: string }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const { data, isLoading } = useCareerDistribution(by);

  if (isLoading) {
    return (
      <MainCard title={t("admin.career.distribution")} darkTitle>
        <Typography>Loading...</Typography>
      </MainCard>
    );
  }

  const labels = (data || []).map((d) => d.label ?? d.key);
  const series = (data || []).map((d) => d.value);

  const options: ApexOptions = {
    labels,
    legend: { position: 'bottom', labels: { colors: theme.palette.text.secondary } },
    colors: [
      theme.palette.primary.main,
      theme.palette.secondary.main,
      theme.palette.success.main,
      theme.palette.warning.main,
      theme.palette.info.main
    ]
  };

  return (
    <MainCard title={t("admin.career.distribution")} darkTitle>
      <Box sx={{ p: 2 }}>
        <Chart options={options} series={series} type="pie" height={320} />
      </Box>
    </MainCard>
  );
}
