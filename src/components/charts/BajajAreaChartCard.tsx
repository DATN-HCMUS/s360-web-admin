import { useEffect, useState } from 'react';

// material-ui
import { useTheme } from '@mui/material/styles';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';

// third party
import Chart from 'react-apexcharts';

// project imports
import bajajChartOptions from './chart-data/bajaj-area-chart';
import ErrorBoundary from 'components/ErrorBoundary';
import { useConfig } from 'shared/hooks';

// ===========================|| DASHBOARD DEFAULT - BAJAJ AREA CHART CARD ||=========================== //

function BajajAreaChartCardCore() {
  const theme = useTheme();
  const {
    state: { fontFamily }
  } = useConfig();

  const secondary800 = theme.palette.secondary.dark;

  const [chartOptions, setChartOptions] = useState(bajajChartOptions);
  const [series] = useState([{ data: [0, 15, 10, 50, 30, 40, 25] }]);

  useEffect(() => {
    setChartOptions({
      ...bajajChartOptions,
      chart: { ...bajajChartOptions.chart, fontFamily },
      colors: [secondary800],
      fill: {
        gradient: {
          colorStops: [
            [
              { offset: 0, color: secondary800, opacity: 0.4 },
              { offset: 100, color: secondary800, opacity: 0.1 }
            ]
          ]
        }
      },
      theme: { mode: 'light' }
    });
  }, [fontFamily, secondary800]);

  return (
    <Card sx={{ bgcolor: 'secondary.light', mt: -1 }}>
      <Grid container sx={{ p: 2, pb: 0 }}>
        <Grid size={12}>
          <Grid container sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
            <Grid>
              <Typography variant="subtitle1" sx={{ color: 'text.primary' }}>
                Bajaj Finery
              </Typography>
            </Grid>
            <Grid>
              <Typography variant="h4" sx={{ color: 'text.primary' }}>
                $1839.00
              </Typography>
            </Grid>
          </Grid>
        </Grid>
        <Grid size={12}>
          <Typography variant="subtitle2" sx={{ color: 'text.secondary' }}>
            10% Profit
          </Typography>
        </Grid>
      </Grid>
      <Chart options={chartOptions} series={series} type="area" height={95} />
    </Card>
  );
}

export default function BajajAreaChartCard() {
  return (
    <ErrorBoundary>
      <BajajAreaChartCardCore />
    </ErrorBoundary>
  );
}
