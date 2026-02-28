import MainCard from 'components/cards/MainCard';
import TotalGrowthBarChart from 'components/charts/TotalGrowthBarChart';
import TotalOrderLineChartCard from 'components/charts/TotalOrderLineChartCard';
import Grid from '@mui/material/Grid';
import { gridSpacing } from 'config/constants';

export default function Analytics() {
    return (
        <MainCard title="Project Analytics">
            <Grid container spacing={gridSpacing}>
                <Grid size={{ xs: 12, md: 8 }}>
                    <TotalGrowthBarChart isLoading={false} />
                </Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                    <TotalOrderLineChartCard isLoading={false} />
                </Grid>
            </Grid>
        </MainCard>
    );
}
