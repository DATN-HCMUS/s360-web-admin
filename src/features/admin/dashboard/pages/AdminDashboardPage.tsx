import { useEffect, useState } from 'react';

// material-ui
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';

// project imports
import EarningCard from 'components/charts/EarningCard';
import PopularCard from 'components/charts/PopularCard';
import TotalOrderLineChartCard from 'components/charts/TotalOrderLineChartCard';
import TotalIncomeDarkCard from 'components/cards/TotalIncomeDarkCard';
import TotalIncomeLightCard from 'components/cards/TotalIncomeLightCard';
import TotalGrowthBarChart from 'components/charts/TotalGrowthBarChart';
import { gridSpacing } from 'shared/constants';
import CareerOverviewCard from 'features/admin/career/components/CareerOverviewCard';
import CareerTrendsChart from 'features/admin/career/components/CareerTrendsChart';
import CareerTopChart from 'features/admin/career/components/CareerTopChart';
import CareerDistributionChart from 'features/admin/career/components/CareerDistributionChart';

// assets
import StorefrontTwoToneIcon from '@mui/icons-material/StorefrontTwoTone';

const AdminDashboardPage = () => {
  const theme = useTheme();
  const [isLoading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(false);
  }, []);

  return (
    <Grid container spacing={gridSpacing}>
      <Grid size={12}>
        <Typography variant="h3" gutterBottom sx={{ color: theme.palette.secondary.main }}>
          Admin Overview
        </Typography>
      </Grid>
      <Grid size={12}>
        <Typography variant="h4" sx={{ mt: 2, mb: 1 }}>
          Career Domain Metrics
        </Typography>
        <Grid container spacing={gridSpacing}>
          <Grid size={12}>
            <CareerOverviewCard />
          </Grid>
          <Grid size={{ xs: 12, md: 8 }}>
            <CareerTrendsChart />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <CareerTopChart />
          </Grid>
          <Grid size={12}>
            <CareerDistributionChart />
          </Grid>
        </Grid>
      </Grid>
      <Grid size={12}>
        <Grid container spacing={gridSpacing}>
          <Grid size={{ lg: 4, md: 6, sm: 6, xs: 12 }}>
            <EarningCard isLoading={isLoading} />
          </Grid>
          <Grid size={{ lg: 4, md: 6, sm: 6, xs: 12 }}>
            <TotalOrderLineChartCard isLoading={isLoading} />
          </Grid>
          <Grid size={{ lg: 4, md: 12, sm: 12, xs: 12 }}>
            <Grid container spacing={gridSpacing}>
              <Grid size={{ sm: 6, xs: 12, md: 6, lg: 12 }}>
                <TotalIncomeDarkCard isLoading={isLoading} />
              </Grid>
              <Grid size={{ sm: 6, xs: 12, md: 6, lg: 12 }}>
                <TotalIncomeLightCard
                  isLoading={isLoading}
                  total={203}
                  label="Total Income"
                  icon={<StorefrontTwoToneIcon fontSize="inherit" />}
                />
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
      <Grid size={12}>
        <Grid container spacing={gridSpacing}>
          <Grid size={{ xs: 12, md: 8 }}>
            <TotalGrowthBarChart isLoading={isLoading} />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <PopularCard isLoading={isLoading} />
          </Grid>
        </Grid>
      </Grid>
    </Grid>
  );
};

export default AdminDashboardPage;
