import Grid from '@mui/material/Grid';
import {
  Box,
  FormControl,
  InputLabel,
  LinearProgress,
  MenuItem,
  Paper,
  Select,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  Business,
  Group,
  PeopleAlt,
  TrendingUp,
  WorkOutline,
} from '@mui/icons-material';
import PageShell from 'shared/ui/components/PageShell';
import ReactApexChart from 'react-apexcharts';
import { useJobStatusCounts } from 'features/hr/jobs';
import StatCard from '../components/StatCard';
import { HOT_INDUSTRIES, HOT_ROLES_BY_INDUSTRY } from '../constants/dashboardData';
import { useAdminTrendChart } from '../hooks/useAdminTrendChart';
import AdminHotIndustriesSection from '../components/AdminHotIndustriesSection';
import { useMemo, useState } from 'react';

const AdminDashboardPage = () => {
  const theme = useTheme();
  const [selectedIndustry, setSelectedIndustry] = useState<keyof typeof HOT_ROLES_BY_INDUSTRY>('Công nghệ thông tin');

  const { data: statusCounts, isLoading: isLoadingCounts } = useJobStatusCounts();

  const totalJobs = (statusCounts?.all ?? 0) || 221;
  const activeJobs = (statusCounts?.active ?? 0) || 184;

  const { trendOptions, trendSeries } = useAdminTrendChart();
  const rolesByIndustry = useMemo(
    () => HOT_ROLES_BY_INDUSTRY[selectedIndustry] ?? HOT_ROLES_BY_INDUSTRY['Công nghệ thông tin'],
    [selectedIndustry]
  );

  return (
    <PageShell eyebrow="Quản trị hệ thống" title="Tổng quan nền tảng">

      {/* ── KPI Cards ─────────────────────────────────────────────── */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {[
          {
            icon: <WorkOutline sx={{ fontSize: 22 }} />,
            label: 'Tin tuyển dụng đang chạy',
            value: activeJobs,
            subLabel: `/${totalJobs} tổng số tin đã tạo`,
            color: theme.palette.primary.main,
            bgColor: alpha(theme.palette.primary.main, 0.14),
            badge: '+12% tháng này',
            isLoading: isLoadingCounts,
          },
          {
            icon: <Business sx={{ fontSize: 22 }} />,
            label: 'Công ty đang tuyển dụng',
            value: 847,
            subLabel: 'Đã xác minh và đang hoạt động',
            color: theme.palette.info.main,
            bgColor: alpha(theme.palette.info.main, 0.14),
            badge: '+8% tháng này',
          },
          {
            icon: <PeopleAlt sx={{ fontSize: 22 }} />,
            label: 'Lượt ứng tuyển tháng này',
            value: 1740,
            subLabel: 'Tổng đơn ứng tuyển qua hệ thống',
            color: theme.palette.success.main,
            bgColor: alpha(theme.palette.success.main, 0.14),
            badge: '+7% so với tháng trước',
          },
          {
            icon: <Group sx={{ fontSize: 22 }} />,
            label: 'Sinh viên đã đăng ký',
            value: 14320,
            subLabel: 'Tài khoản sinh viên trên nền tảng',
            color: theme.palette.warning.main,
            bgColor: alpha(theme.palette.warning.main, 0.14),
            badge: '+3% tháng này',
          },
        ].map((card) => (
          <Grid key={card.label} size={{ xs: 12, sm: 6, xl: 3 }}>
            <StatCard {...card} />
          </Grid>
        ))}
      </Grid>

      {/* ── Trend Chart + Hot IT Roles ────────────────────────────── */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 3 }}>
              <Box>
                <Typography variant="h5" fontWeight={700} sx={{ mb: 0.5 }}>Xu hướng nền tảng (12 tháng qua)</Typography>
                <Typography variant="body2" color="text.secondary">Theo dõi tăng trưởng theo tháng</Typography>
              </Box>
            </Stack>
            <ReactApexChart type="area" options={trendOptions} series={trendSeries} height={280} />
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between" sx={{ mb: 2.5 }}>
              <Stack direction="row" spacing={1} alignItems="center">
              <TrendingUp color="primary" />
                <Box>
                  <Typography variant="h6" fontWeight={700}>Top vai trò theo ngành</Typography>
                  <Typography variant="caption" color="text.secondary">% đơn ứng tuyển tháng 5/2025</Typography>
                </Box>
              </Stack>
              <FormControl size="small" sx={{ minWidth: 170 }}>
                <InputLabel id="industry-select-label">Ngành</InputLabel>
                <Select
                  labelId="industry-select-label"
                  value={selectedIndustry}
                  label="Ngành"
                  onChange={(event) => setSelectedIndustry(event.target.value as keyof typeof HOT_ROLES_BY_INDUSTRY)}
                >
                  {HOT_INDUSTRIES.map((industry) => (
                    <MenuItem key={industry.name} value={industry.name}>{industry.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>
            <Stack spacing={2}>
              {rolesByIndustry.map((item) => (
                <Box key={item.role}>
                  <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                    <Typography variant="caption" fontWeight={500}>{item.role}</Typography>
                    <Typography variant="caption" fontWeight={700} color="primary.main">{item.pct}%</Typography>
                  </Stack>
                  <LinearProgress
                    variant="determinate"
                    value={item.pct}
                    sx={{
                      height: 7,
                      borderRadius: 4,
                      bgcolor: alpha(theme.palette.primary.main, 0.12),
                      '& .MuiLinearProgress-bar': { bgcolor: theme.palette.primary.main, borderRadius: 4 },
                    }}
                  />
                </Box>
              ))}
            </Stack>
          </Paper>
        </Grid>
      </Grid>

      {/* ── Hot Industries ────────────────────────────────────────── */}
      <AdminHotIndustriesSection />

    </PageShell>
  );
};

export default AdminDashboardPage;

