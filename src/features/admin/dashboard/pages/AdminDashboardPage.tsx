import Grid from '@mui/material/Grid';
import { Box, FormControl, InputLabel, LinearProgress, MenuItem, Paper, Select, Skeleton, Stack, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { Business, Group, PeopleAlt, TrendingUp, WorkOutline } from '@mui/icons-material';
import PageShell from 'shared/ui/components/PageShell';
import ReactApexChart from 'react-apexcharts';
import StatCard from '../components/StatCard';
import AdminHotIndustriesSection from '../components/AdminHotIndustriesSection';
import { useAdminDashboardStats } from '../hooks/useAdminDashboardStats';
import { useAdminMarketInsights } from '../hooks/useAdminMarketInsights';
import { useAdminTrendChart } from '../hooks/useAdminTrendChart';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { HotRoleItem } from '../hooks/useAdminMarketInsights';

const AdminDashboardPage = () => {
  const { t } = useTranslation();
  const theme = useTheme();

  const { data: dashboardStats, isLoading: isLoadingStats } = useAdminDashboardStats();
  const { data: marketInsights, isLoading: isLoadingMarket } = useAdminMarketInsights();

  const marketIndustries = useMemo(() => marketInsights?.industries ?? [], [marketInsights?.industries]);
  const hotRolesByIndustry = useMemo(() => marketInsights?.hotRolesByIndustry ?? {}, [marketInsights?.hotRolesByIndustry]);

  const firstIndustryId = marketIndustries[0]?.id ?? '';
  const [selectedIndustryId, setSelectedIndustryId] = useState<string>('');

  // Sync selected industry with available data
  const actualIndustryId = useMemo(() => {
    if (selectedIndustryId && hotRolesByIndustry[selectedIndustryId]) return selectedIndustryId;
    if (hotRolesByIndustry[firstIndustryId]) return firstIndustryId;
    return '';
  }, [selectedIndustryId, firstIndustryId, hotRolesByIndustry]);

  const rolesByIndustry: HotRoleItem[] = useMemo(
    () => (actualIndustryId ? (hotRolesByIndustry[actualIndustryId] ?? []) : []),
    [actualIndustryId, hotRolesByIndustry]
  );

  const totalJobs = dashboardStats?.totalJobs ?? 0;
  const activeJobs = dashboardStats?.activeJobs ?? 0;
  const activeJobsGrowthPct = dashboardStats?.activeJobsGrowthPct ?? 0;
  const verifiedCompanies = dashboardStats?.verifiedCompanies ?? 0;
  const companiesGrowthPct = dashboardStats?.companiesGrowthPct ?? 0;
  const monthApplications = dashboardStats?.monthApplications ?? 0;
  const appGrowthPct = dashboardStats?.appGrowthPct ?? 0;
  const totalStudents = dashboardStats?.totalStudents ?? 0;
  const studentsGrowthPct = dashboardStats?.studentsGrowthPct ?? 0;

  const { trendOptions, trendSeries, isLoading: isTrendLoading } = useAdminTrendChart();

  // Map industry ID to name for the select
  const industryOptions = useMemo(
    () =>
      marketIndustries.map((ind) => ({
        id: ind.id,
        name: ind.name
      })),
    [marketIndustries]
  );

  return (
    <PageShell eyebrow={t('admin.dashboard.eyebrow', 'Admin Dashboard')} title={t('admin.dashboard.title', 'Tổng quan nền tảng')}>
      {/* ── KPI Cards ─────────────────────────────────────────────── */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {[
          {
            icon: <WorkOutline sx={{ fontSize: 22 }} />,
            label: t('admin.dashboard.activeJobsLabel', 'Tin tuyển dụng đang chạy'),
            value: activeJobs,
            subLabel: t('admin.dashboard.activeJobsSubLabel', '/{{total}} tổng số tin đã tạo', { total: totalJobs }),
            color: theme.palette.primary.main,
            bgColor: alpha(theme.palette.primary.main, 0.14),
            badge: t('admin.dashboard.thisMonthGrowth', '{{prefix}}{{pct}}% tháng này', { prefix: activeJobsGrowthPct >= 0 ? '+' : '', pct: activeJobsGrowthPct }),
            badgeIsPositive: activeJobsGrowthPct >= 0,
            isLoading: isLoadingStats
          },
          {
            icon: <Business sx={{ fontSize: 22 }} />,
            label: t('admin.dashboard.verifiedCompaniesLabel', 'Công ty đang tuyển dụng'),
            value: verifiedCompanies,
            subLabel: t('admin.dashboard.verifiedCompaniesSubLabel', 'Đã xác minh và đang hoạt động'),
            color: theme.palette.info.main,
            bgColor: alpha(theme.palette.info.main, 0.14),
            badge: t('admin.dashboard.thisMonthGrowth', '{{prefix}}{{pct}}% tháng này', { prefix: companiesGrowthPct >= 0 ? '+' : '', pct: companiesGrowthPct }),
            badgeIsPositive: companiesGrowthPct >= 0,
            isLoading: isLoadingStats
          },
          {
            icon: <PeopleAlt sx={{ fontSize: 22 }} />,
            label: t('admin.dashboard.monthAppsLabel', 'Lượt ứng tuyển tháng này'),
            value: monthApplications,
            subLabel: t('admin.dashboard.monthAppsSubLabel', 'Tổng đơn ứng tuyển qua hệ thống'),
            color: theme.palette.success.main,
            bgColor: alpha(theme.palette.success.main, 0.14),
            badge: t('admin.dashboard.lastMonthGrowth', '{{prefix}}{{pct}}% so với tháng trước', { prefix: appGrowthPct >= 0 ? '+' : '', pct: appGrowthPct }),
            badgeIsPositive: appGrowthPct >= 0,
            isLoading: isLoadingStats
          },
          {
            icon: <Group sx={{ fontSize: 22 }} />,
            label: t('admin.dashboard.studentsLabel', 'Sinh viên đã đăng ký'),
            value: totalStudents,
            subLabel: t('admin.dashboard.studentsSubLabel', 'Tài khoản sinh viên trên nền tảng'),
            color: theme.palette.warning.main,
            bgColor: alpha(theme.palette.warning.main, 0.14),
            badge: t('admin.dashboard.thisMonthGrowth', '{{prefix}}{{pct}}% tháng này', { prefix: studentsGrowthPct >= 0 ? '+' : '', pct: studentsGrowthPct }),
            badgeIsPositive: studentsGrowthPct >= 0,
            isLoading: isLoadingStats
          }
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
                <Typography variant="h5" fontWeight={700} sx={{ mb: 0.5 }}>
                  {t('admin.dashboard.trendTitle', 'Xu hướng nền tảng (12 tháng qua)')}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t('admin.dashboard.trendSub', 'Theo dõi tăng trưởng theo tháng')}
                </Typography>
              </Box>
            </Stack>
            {isTrendLoading ? (
              <Skeleton variant="rounded" height={280} />
            ) : (
              <ReactApexChart type="area" options={trendOptions} series={trendSeries} height={280} />
            )}
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between" sx={{ mb: 2.5 }}>
              <Stack direction="row" spacing={1} alignItems="center">
                <TrendingUp color="primary" />
                <Box>
                  <Typography variant="h6" fontWeight={700}>
                    {t('admin.dashboard.topRolesTitle', 'Top vai trò theo ngành')}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {t('admin.dashboard.topRolesSub', '% đơn ứng tuyển tháng này')}
                  </Typography>
                </Box>
              </Stack>
              <FormControl size="small" sx={{ minWidth: 170 }}>
                <InputLabel id="industry-select-label">{t('admin.dashboard.industry', 'Ngành')}</InputLabel>
                <Select
                  labelId="industry-select-label"
                  value={actualIndustryId}
                  label={t('admin.dashboard.industry', 'Ngành')}
                  onChange={(event) => setSelectedIndustryId(event.target.value)}
                >
                  {industryOptions.map((ind) => (
                    <MenuItem key={ind.id} value={ind.id}>
                      {ind.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>
            <Stack spacing={2}>
              {rolesByIndustry.map((item) => (
                <Box key={item.id}>
                  <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                    <Typography variant="caption" fontWeight={500}>
                      {item.name}
                    </Typography>
                    <Typography variant="caption" fontWeight={700} color="primary.main">
                      {item.pct}%
                    </Typography>
                  </Stack>
                  <LinearProgress
                    variant="determinate"
                    value={item.pct}
                    sx={{
                      height: 7,
                      borderRadius: 4,
                      bgcolor: alpha(theme.palette.primary.main, 0.12),
                      '& .MuiLinearProgress-bar': { bgcolor: theme.palette.primary.main, borderRadius: 4 }
                    }}
                  />
                </Box>
              ))}
              {rolesByIndustry.length === 0 && (
                <Typography variant="body2" color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
                  {t('common.noData', 'Chưa có dữ liệu')}
                </Typography>
              )}
            </Stack>
          </Paper>
        </Grid>
      </Grid>

      {/* ── Hot Industries ────────────────────────────────────────── */}
      <AdminHotIndustriesSection industries={marketIndustries} isLoading={isLoadingMarket} />
    </PageShell>
  );
};

export default AdminDashboardPage;
