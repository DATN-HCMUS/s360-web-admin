import React from 'react';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import MainCard from 'components/cards/MainCard';
import { gridSpacing } from 'shared/constants';
import useCareerOverview from '../hooks/useCareerOverview';
import Box from '@mui/material/Box';
import { useTheme, alpha } from '@mui/material/styles';

const formatNumber = (v: number | string | null) => {
  if (v === null || v === undefined || v === '-') return '-';
  if (typeof v === 'number') return new Intl.NumberFormat().format(v);
  return String(v);
};

const MetricItem = ({ label, value, color }: { label: string; value: number | string | null; color?: string }) => {
  const theme = useTheme();
  const bg = color ? ((theme.palette as unknown as Record<string, unknown>)[color] ?? color) : theme.palette.background.paper;
  const background = color ? bg : theme.palette.mode === 'dark' ? alpha(theme.palette.primary.main, 0.08) : '#fff';

  return (
    <Box sx={{ p: 1 }}>
      <Box sx={{ p: 2, borderRadius: 2, bgcolor: background, textAlign: 'center', minHeight: 88 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary' }}>
          {formatNumber(value)}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {label}
        </Typography>
      </Box>
    </Box>
  );
};

export default function CareerOverviewCard() {
  const { data, isLoading } = useCareerOverview();

  if (isLoading || !data) {
    return (
      <MainCard title="Career Domain - Key Metrics" darkTitle>
        <Typography>Loading...</Typography>
      </MainCard>
    );
  }

  return (
    <MainCard title="Career Domain - Key Metrics" darkTitle>
      <Grid container spacing={gridSpacing} sx={{ p: 2 }}>
        <Grid size={{ xs: 6, sm: 4, md: 2 }}>
          <MetricItem label="Active Jobs" value={data.activeJobs} color="primary.main" />
        </Grid>
        <Grid size={{ xs: 6, sm: 4, md: 2 }}>
          <MetricItem label="New Jobs" value={data.newJobs} color="secondary.main" />
        </Grid>
        <Grid size={{ xs: 6, sm: 4, md: 2 }}>
          <MetricItem label="Companies Posting" value={data.companiesPosting} color="success.main" />
        </Grid>
        <Grid size={{ xs: 6, sm: 4, md: 2 }}>
          <MetricItem label="Applications" value={data.applications} color="success.main" />
        </Grid>
        <Grid size={{ xs: 6, sm: 4, md: 2 }}>
          <MetricItem label="Interviews" value={data.interviews} color="success.main" />
        </Grid>
        <Grid size={{ xs: 6, sm: 4, md: 2 }}>
          <MetricItem label="Contact Reveals" value={data.contactReveals} color="success.main" />
        </Grid>

        <Grid size={{ xs: 6, sm: 4, md: 2 }}>
          <MetricItem label="Saves" value={data.saves} color="success.main" />
        </Grid>
        <Grid size={{ xs: 6, sm: 4, md: 2 }}>
          <MetricItem label="Reports" value={data.reports} color="warning.main" />
        </Grid>
        <Grid size={{ xs: 6, sm: 4, md: 3 }}>
          <MetricItem label="Avg Salary" value={data.avgSalary ?? '-'} color="warning.main" />
        </Grid>
        <Grid size={{ xs: 6, sm: 4, md: 3 }}>
          <MetricItem label="Median Salary" value={data.medianSalary ?? '-'} color="info.main" />
        </Grid>
      </Grid>
    </MainCard>
  );
}
