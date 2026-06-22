import { useEffect, useState } from 'react';

// material-ui
import Grid from '@mui/material/Grid';
import SectionCard from 'shared/ui/components/SectionCard';
import PageShell from 'shared/ui/components/PageShell';

// project imports
import EarningCard from 'components/charts/EarningCard';
import TotalOrderLineChartCard from 'components/charts/TotalOrderLineChartCard';
import TotalGrowthBarChart from 'components/charts/TotalGrowthBarChart';
import { gridSpacing } from 'shared/constants';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

const ManagerDashboardPage = () => {
  const { t } = useTranslation();
  const [isLoading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(false);
  }, []);

  return (
    <PageShell eyebrow={t('manager.dashboard.eyebrow')} title={t('manager.dashboard.title')}>
      <Grid container spacing={gridSpacing}>
        <Grid size={12}>
          <Grid container spacing={gridSpacing}>
            <Grid size={{ lg: 6, md: 6, sm: 6, xs: 12 }}>
              <EarningCard isLoading={isLoading} />
            </Grid>
            <Grid size={{ lg: 6, md: 6, sm: 6, xs: 12 }}>
              <TotalOrderLineChartCard isLoading={isLoading} />
            </Grid>
          </Grid>
        </Grid>
        <Grid size={12}>
          <Grid container spacing={gridSpacing}>
            <Grid size={{ xs: 12, md: 8 }}>
              <TotalGrowthBarChart isLoading={isLoading} />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <SectionCard title={t('manager.dashboard.teamMorale')}>
                <Typography variant="body1">{t('manager.dashboard.teamMoraleText')}</Typography>
              </SectionCard>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </PageShell>
  );
};

export default ManagerDashboardPage;
