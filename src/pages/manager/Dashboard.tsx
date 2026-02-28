import { useEffect, useState } from 'react';

// material-ui
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';

// project imports
import EarningCard from 'components/charts/EarningCard';
import TotalOrderLineChartCard from 'components/charts/TotalOrderLineChartCard';
import TotalGrowthBarChart from 'components/charts/TotalGrowthBarChart';
import { gridSpacing } from 'config/constants';
import MainCard from 'components/cards/MainCard';

const ManagerDashboard = () => {
    const [isLoading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(false);
    }, []);

    return (
        <Grid container spacing={gridSpacing}>
            <Grid size={12}>
                 <Typography variant="h3" gutterBottom>
                    Manager Overview
                </Typography>
            </Grid>
            <Grid size={12}>
                <Grid container spacing={gridSpacing}>
                    <Grid size={{ lg: 6, md: 6, sm: 6, xs: 12 }}>
                         {/* Reusing cards but treating them as Project stats */}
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
                         {/* Team Performance */}
                        <TotalGrowthBarChart isLoading={isLoading} />
                    </Grid>
                    <Grid size={{ xs: 12, md: 4 }}>
                        <MainCard title="Team Mood">
                            <Typography variant="body1">
                                Team morale is high this week. 95% tasks completed on time.
                            </Typography>
                        </MainCard>
                    </Grid>
                </Grid>
            </Grid>
        </Grid>
    );
};

export default ManagerDashboard;
