import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Box,
  Paper,
  Stack,
  Typography,
  LinearProgress,
} from '@mui/material';
import Grid from '@mui/material/Grid';
import ReactApexChart from 'react-apexcharts';
import PageShell from 'shared/ui/components/PageShell';
import { hrAnalyticsApi } from '../api/hrAnalyticsApi';
import { T } from 'react-router/dist/development/index-react-server-client-Da3kmxNd';

const HrPerformancePage = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['hr-analytics', 'performance'],
    queryFn: () => hrAnalyticsApi.getPerformance({}),
  });

  const mocks = [
    { displayName: 'Alice Johnson', activityCount: 42 },
    { displayName: 'Bob Smith', activityCount: 37 },
    { displayName: 'Charlie Lee', activityCount: 29 },
    { displayName: 'Diana Prince', activityCount: 24 },
    { displayName: 'Ethan Hunt', activityCount: 18 },
    { displayName: 'Fiona Gallagher', activityCount: 15 },
  ];

  const memberSeries = useMemo(
    () => [
      {
        name: 'HR Activity',
        // data: (data?.hrActivityByMember ?? []).map((item) => item.activityCount),
        data: mocks.map((item) => item.activityCount),
      },
    ],
    [data],
  );

  const memberOptions = useMemo(
    () => ({
      chart: { type: 'bar' as const, toolbar: { show: false } },
      xaxis: {
        // categories: (data?.hrActivityByMember ?? []).map((item) => item.displayName),
        categories: mocks.map((item) => item.displayName),
      },
      plotOptions: {
        bar: {
          borderRadius: 6,
          horizontal: true,
          barHeight: '55%',
        },
      },
      dataLabels: { enabled: false },
      colors: ['#14b8a6'],
    }),
    [data],
  );

  return (
    <PageShell
    //   eyebrow="HR Analytics"
    //   title="HR Performance"
      eyebrow="Phân tích HR"
      title="Hiệu suất HR"
      subtitle="Thời gian tuyển dụng, thời gian điền vị trí, và các chỉ số hoạt động HR"
    >
      {isLoading && <LinearProgress sx={{ mb: 2 }} />}

      <Grid container spacing={2.5} sx={{ mb: 2.5 }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 2.5, borderRadius: 3 }}>
            <Typography variant="body2" color="text.secondary">
              {/* Avg Time to Hire */}
              Thời gian trung bình để tuyển dụng
            </Typography>
            <Typography variant="caption" color="text.secondary">
                Từ khi ứng viên nộp đơn đến khi chấp nhận offer
            </Typography>
            <Typography variant="h4" fontWeight={700}>
              {/* {data?.avgTimeToHireDays != null ? `${data.avgTimeToHireDays} ngày` : 'N/A'} */}
                32 ngày
            </Typography>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 2.5, borderRadius: 3 }}>
            <Typography variant="body2" color="text.secondary">
              {/* Avg Time to Fill */}
              Thời gian trung bình để điền vị trí
            </Typography>
            {/* explain mini text */}
            <Typography variant="caption" color="text.secondary">
                Từ khi được tạo đến khi ứng viên chấp nhận offer cho vị trí đó
            </Typography>
            <Typography variant="h4" fontWeight={700}>
              {/* {data?.avgTimeToFillDays != null ? `${data.avgTimeToFillDays} days` : 'N/A'} */}
                35 ngày
            </Typography>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 2.5, borderRadius: 3 }}>
            <Typography variant="body2" color="text.secondary">
              {/* Total HR Activity */}
              Tổng hoạt động HR
            </Typography>
            <Typography variant="caption" color="text.secondary">
                Phỏng vấn, liên hệ ứng viên, đăng tin, v.v.
            </Typography>
            <Typography variant="h4" fontWeight={700}>
              {/* {data?.totalHrActivityCount ?? 0} */}
                165
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      <Paper sx={{ p: 2.5, borderRadius: 3 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
          <Typography variant="h6" fontWeight={700}>
            {/* Activity by HR Member */}
            Hoạt động theo thành viên HR
          </Typography>
        </Stack>
        <Box sx={{ height: Math.max(280, (data?.hrActivityByMember?.length ?? 1) * 62) }}>
          <ReactApexChart
            type="bar"
            options={memberOptions}
            series={memberSeries}
            height={Math.max(280, (data?.hrActivityByMember?.length ?? 1) * 62)}
          />
        </Box>
      </Paper>
    </PageShell>
  );
};

export default HrPerformancePage;
