/* eslint-disable mui-theme-tokens/no-hardcoded-colors */
import React from 'react';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import MainCard from 'components/cards/MainCard';
import { gridSpacing } from 'shared/constants';
import useCareerOverview from '../hooks/useCareerOverview';
import Box from '@mui/material/Box';
import { useTheme, alpha } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';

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
        <Typography variant="h5" sx={{ fontWeight: 700, color: '#ffffff' }}>
          {formatNumber(value)}
        </Typography>
        <Typography variant="caption" color="#fff2f2" sx={{ mt: 0.5, display: 'block' }}>
          {label}
        </Typography>
      </Box>
    </Box>
  );
};

export default function CareerOverviewCard() {
  const { t } = useTranslation();
  const { data, isLoading } = useCareerOverview();

  if (isLoading || !data) {
    return (
      <MainCard title={t('admin.career.title')} darkTitle>
        <Typography>Loading...</Typography>
      </MainCard>
    );
  }

  return (
    <MainCard title={t('admin.career.title')} darkTitle>
      <Grid container spacing={gridSpacing} sx={{ p: 2 }}>
        <Grid size={{ xs: 6, sm: 4, md: 2 }}>
          <MetricItem label={t('admin.career.activeJobs')} value={data.activeJobs} color="primary.main" />
        </Grid>
        <Grid size={{ xs: 6, sm: 4, md: 2 }}>
          <MetricItem label={t('admin.career.newJobs')} value={data.newJobs} color="secondary.main" />
        </Grid>
        <Grid size={{ xs: 6, sm: 4, md: 2 }}>
          <MetricItem label={t('admin.career.companiesPosting')} value={data.companiesPosting} color="success.main" />
        </Grid>
        <Grid size={{ xs: 6, sm: 4, md: 2 }}>
          <MetricItem label={t('admin.career.applications')} value={data.applications} color="success.main" />
        </Grid>
        <Grid size={{ xs: 6, sm: 4, md: 2 }}>
          <MetricItem label={t('hr.sidebar.interviews')} value={data.interviews} color="success.main" />
        </Grid>
        <Grid size={{ xs: 6, sm: 4, md: 2 }}>
          <MetricItem label={t('admin.career.contactReveals')} value={data.contactReveals} color="success.main" />
        </Grid>

        <Grid size={{ xs: 6, sm: 4, md: 2 }}>
          <MetricItem label={t('admin.career.saves')} value={data.saves} color="success.main" />
        </Grid>
        <Grid size={{ xs: 6, sm: 4, md: 2 }}>
          <MetricItem label={t('admin.career.reports')} value={data.reports} color="warning.main" />
        </Grid>
        <Grid size={{ xs: 6, sm: 4, md: 3 }}>
          <MetricItem label={t('admin.career.avgSalary')} value={data.avgSalary ?? '-'} color="warning.main" />
        </Grid>
        <Grid size={{ xs: 6, sm: 4, md: 3 }}>
          <MetricItem label={t('admin.career.medianSalary')} value={data.medianSalary ?? '-'} color="info.main" />
        </Grid>
      </Grid>
    </MainCard>
  );
}
