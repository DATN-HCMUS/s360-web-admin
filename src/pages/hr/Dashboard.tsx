import { useMemo } from 'react';
import Grid from '@mui/material/Grid';
import { Box, Paper, Typography, Stack, Chip, Avatar, LinearProgress, Skeleton, Button, Divider } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  WorkOutline,
  HourglassEmpty,
  Block,
  DraftsOutlined,
  CheckCircle,
  Add,
  ArrowForward,
  PeopleAlt,
  CalendarToday
} from '@mui/icons-material';
import ReactApexChart from 'react-apexcharts';
import { useNavigate } from 'react-router-dom';
import { useJobs, useJobStatusCounts } from 'services/jobService';
import type { JobListItem } from 'types';

// ==============================|| CONSTANTS ||============================== //

const STATUS_CONFIG: Record<string, { label: string; icon: React.ReactNode }> = {
  active: { label: 'Đang hoạt động', icon: <CheckCircle sx={{ fontSize: 20 }} /> },
  pending: { label: 'Chờ duyệt', icon: <HourglassEmpty sx={{ fontSize: 20 }} /> },
  expired: { label: 'Hết hạn', icon: <Block sx={{ fontSize: 20 }} /> },
  draft: { label: 'Nháp', icon: <DraftsOutlined sx={{ fontSize: 20 }} /> }
};

const deriveJobStatus = (job: JobListItem): 'active' | 'pending' | 'expired' | 'draft' => {
  if (!job.isActive) return 'draft';
  if (new Date(job.deadline) <= new Date()) return 'expired';
  return 'active';
};

const formatDeadline = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

// ==============================|| STAT CARD ||============================== //

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
  bgColor: string;
  subtitle: string;
  isLoading?: boolean;
}

const StatCard = ({ icon, label, value, color, bgColor, subtitle, isLoading }: StatCardProps) => (
  <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', height: '100%' }}>
    {isLoading ? (
      <Stack spacing={1.5}>
        <Skeleton variant="rounded" width={48} height={48} sx={{ borderRadius: 2 }} />
        <Skeleton variant="text" width="40%" height={44} />
        <Skeleton variant="text" width="60%" height={20} />
        <Skeleton variant="text" width="70%" height={16} />
      </Stack>
    ) : (
      <Stack spacing={2}>
        <Stack
          sx={{
            p: 1.25,
            borderRadius: 2.5,
            bgcolor: bgColor,
            color,
            display: 'inline-flex',
            width: 'fit-content'
          }}
        >
          {icon}
        </Stack>
        <Box>
          <Typography variant="h3" fontWeight={700} sx={{ mb: 0.25, lineHeight: 1.2 }}>
            {value.toLocaleString()}
          </Typography>
          <Typography variant="body2" fontWeight={600} sx={{ mb: 0.25 }}>
            {label}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {subtitle}
          </Typography>
        </Box>
      </Stack>
    )}
  </Paper>
);

// ==============================|| HR DASHBOARD PAGE ||============================== //

const HRDashboard = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const isDarkMode = theme.palette.mode === 'dark';

  const statusStyles = useMemo(
    () => ({
      active: { color: theme.palette.success.main, bgColor: alpha(theme.palette.success.main, 0.14) },
      pending: { color: theme.palette.warning.main, bgColor: alpha(theme.palette.warning.main, 0.14) },
      expired: { color: theme.palette.error.main, bgColor: alpha(theme.palette.error.main, 0.14) },
      draft: { color: theme.palette.text.secondary, bgColor: alpha(theme.palette.text.secondary, 0.12) },
      all: { color: theme.palette.primary.main, bgColor: alpha(theme.palette.primary.main, 0.14) }
    }),
    [theme]
  );

  const { data: statusCounts, isLoading: isLoadingCounts } = useJobStatusCounts();
  const { data: recentJobsData, isLoading: isLoadingRecent } = useJobs({ page: 1, limit: 6 });

  const recentJobs = recentJobsData?.jobs ?? [];
  const total = statusCounts?.all ?? 0;

  const today = new Date().toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });

  // ── ApexCharts donut options ──────────────────────────────────────────
  const donutSeries = useMemo(
    () => [statusCounts?.active ?? 0, statusCounts?.pending ?? 0, statusCounts?.expired ?? 0, statusCounts?.draft ?? 0],
    [statusCounts]
  );

  const donutOptions = useMemo(
    () => ({
      chart: { type: 'donut' as const, background: 'transparent', toolbar: { show: false } },
      labels: ['Đang hoạt động', 'Chờ duyệt', 'Hết hạn', 'Nháp'],
      colors: [statusStyles.active.color, statusStyles.pending.color, statusStyles.expired.color, statusStyles.draft.color],
      legend: {
        show: true,
        position: 'bottom' as const,
        labels: { colors: theme.palette.text.primary },
        fontSize: '13px',
        markers: { size: 8 }
      },
      dataLabels: { enabled: false },
      plotOptions: {
        pie: {
          donut: {
            size: '68%',
            labels: {
              show: true,
              total: {
                show: true,
                label: 'Tổng',
                color: theme.palette.text.secondary,
                fontSize: '13px',
                fontWeight: 500,
                formatter: () => String(total)
              },
              value: {
                color: theme.palette.text.primary,
                fontWeight: 700,
                fontSize: '22px'
              }
            }
          }
        }
      },
      stroke: { width: 2, colors: [theme.palette.background.paper] },
      tooltip: { theme: isDarkMode ? 'dark' : 'light' }
    }),
    [theme, isDarkMode, total, statusStyles]
  );

  return (
    <Box>
      {/* ── Welcome Header ──────────────────────────────────────── */}
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 4 }}>
        <Box>
          <Typography variant="h3" fontWeight={700} sx={{ mb: 0.5 }}>
            Tổng quan tuyển dụng 👋
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {today}
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => navigate('/hr/jobs')}
        >
          Đăng tin mới
        </Button>
      </Stack>

      {/* ── Stats Row ───────────────────────────────────────────── */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {[
          {
            icon: <CheckCircle sx={{ fontSize: 22 }} />,
            label: 'Đang hoạt động',
            value: statusCounts?.active ?? 0,
            color: statusStyles.active.color,
            bgColor: statusStyles.active.bgColor,
            subtitle: 'Tin tuyển dụng đang chạy'
          },
          {
            icon: <HourglassEmpty sx={{ fontSize: 22 }} />,
            label: 'Chờ duyệt',
            value: statusCounts?.pending ?? 0,
            color: statusStyles.pending.color,
            bgColor: statusStyles.pending.bgColor,
            subtitle: 'Cần xem xét phê duyệt'
          },
          {
            icon: <WorkOutline sx={{ fontSize: 22 }} />,
            label: 'Tổng tin đăng',
            value: statusCounts?.all ?? 0,
            color: statusStyles.all.color,
            bgColor: statusStyles.all.bgColor,
            subtitle: 'Tất cả tin tuyển dụng'
          },
          {
            icon: <Block sx={{ fontSize: 22 }} />,
            label: 'Đã hết hạn',
            value: statusCounts?.expired ?? 0,
            color: statusStyles.expired.color,
            bgColor: statusStyles.expired.bgColor,
            subtitle: 'Tin tuyển dụng hết hạn'
          }
        ].map((stat) => (
          <Grid key={stat.label} size={{ xs: 12, sm: 6, lg: 3 }}>
            <StatCard {...stat} isLoading={isLoadingCounts} />
          </Grid>
        ))}
      </Grid>

      {/* ── Status Breakdown + Recent Jobs ──────────────────────── */}
      <Grid container spacing={3}>
        {/* ── Donut Chart: Job Status Breakdown ── */}
        <Grid size={{ xs: 12, md: 5 }}>
          <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <Typography variant="h5" fontWeight={700} sx={{ mb: 0.5 }}>
              Phân bố trạng thái tin đăng
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Tổng quan tình trạng tất cả tin tuyển dụng
            </Typography>

            {isLoadingCounts ? (
              <Stack alignItems="center" spacing={2} sx={{ py: 2 }}>
                <Skeleton variant="circular" width={200} height={200} />
                <Stack spacing={1} sx={{ width: '100%' }}>
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} variant="rounded" height={28} sx={{ borderRadius: 2 }} />
                  ))}
                </Stack>
              </Stack>
            ) : total === 0 ? (
              <Box sx={{ textAlign: 'center', py: 6, color: 'text.secondary' }}>
                <WorkOutline sx={{ fontSize: 56, mb: 1, opacity: 0.35 }} />
                <Typography variant="body2">Chưa có tin tuyển dụng nào</Typography>
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  size="small"
                  onClick={() => navigate('/hr/jobs')}
                  sx={{ mt: 2 }}
                >
                  Đăng tin đầu tiên
                </Button>
              </Box>
            ) : (
              <>
                <ReactApexChart type="donut" series={donutSeries} options={donutOptions} height={260} />
                <Stack spacing={1.5} sx={{ mt: 1 }}>
                  {Object.entries(STATUS_CONFIG).map(([key, cfg]) => {
                    const count = (statusCounts as unknown as Record<string, number> | undefined)?.[key] ?? 0;
                    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                    const statusStyle = statusStyles[key as keyof typeof statusStyles];
                    return (
                      <Box key={key}>
                        <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                          <Typography variant="caption" color="text.secondary" fontWeight={500}>
                            {cfg.label}
                          </Typography>
                          <Typography variant="caption" fontWeight={700} sx={{ color: statusStyle.color }}>
                            {count} ({pct}%)
                          </Typography>
                        </Stack>
                        <LinearProgress
                          variant="determinate"
                          value={pct}
                          sx={{
                            borderRadius: 4,
                            height: 6,
                            bgcolor: alpha(statusStyle.color, 0.15),
                            '& .MuiLinearProgress-bar': { bgcolor: statusStyle.color, borderRadius: 4 }
                          }}
                        />
                      </Box>
                    );
                  })}
                </Stack>
              </>
            )}
          </Paper>
        </Grid>

        {/* ── Recent Jobs ── */}
        <Grid size={{ xs: 12, md: 7 }}>
          <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
              <Box>
                <Typography variant="h5" fontWeight={700} sx={{ mb: 0.5 }}>
                  Tin tuyển dụng gần đây
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Các tin đăng mới nhất của bạn
                </Typography>
              </Box>
              <Button
                size="small"
                endIcon={<ArrowForward />}
                onClick={() => navigate('/hr/jobs')}
                sx={{ textTransform: 'none', fontWeight: 600 }}
              >
                Xem tất cả
              </Button>
            </Stack>

            {isLoadingRecent ? (
              <Stack spacing={0} divider={<Divider />}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <Box key={i} sx={{ py: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Skeleton variant="rounded" width={44} height={44} sx={{ borderRadius: 2, flexShrink: 0 }} />
                    <Box sx={{ flex: 1 }}>
                      <Skeleton variant="text" width="55%" height={20} />
                      <Skeleton variant="text" width="35%" height={16} />
                    </Box>
                    <Stack alignItems="flex-end" spacing={0.5}>
                      <Skeleton variant="rounded" width={90} height={22} sx={{ borderRadius: 10 }} />
                      <Skeleton variant="text" width={70} height={14} />
                    </Stack>
                  </Box>
                ))}
              </Stack>
            ) : recentJobs.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 6, color: 'text.secondary' }}>
                <WorkOutline sx={{ fontSize: 56, mb: 1, opacity: 0.35 }} />
                <Typography variant="body2">Chưa có tin tuyển dụng nào</Typography>
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={() => navigate('/hr/jobs')}
                  sx={{ mt: 2 }}
                >
                  Đăng tin đầu tiên
                </Button>
              </Box>
            ) : (
              <Stack divider={<Divider />} spacing={0}>
                {recentJobs.map((job) => {
                  const statusKey = deriveJobStatus(job);
                  const cfg = STATUS_CONFIG[statusKey];
                  const statusStyle = statusStyles[statusKey];
                  return (
                    <Box
                      key={job.id}
                      onClick={() => navigate(`/hr/jobs/${job.id}`)}
                      sx={{
                        py: 1.75,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                        cursor: 'pointer',
                        borderRadius: 2,
                        px: 1,
                        mx: -1,
                        transition: 'background-color 0.15s',
                        '&:hover': { bgcolor: 'action.hover' }
                      }}
                    >
                      <Avatar
                        src={job.company?.logoUrl ?? ''}
                        variant="rounded"
                        sx={{
                          width: 44,
                          height: 44,
                          bgcolor: alpha(theme.palette.primary.main, 0.1),
                          color: 'primary.main',
                          borderRadius: 2,
                          fontWeight: 700,
                          flexShrink: 0
                        }}
                      >
                        {job.company?.name?.charAt(0)?.toUpperCase() ?? 'J'}
                      </Avatar>

                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="body2" fontWeight={600} noWrap>
                          {job.title}
                        </Typography>
                        <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.25 }} flexWrap="wrap">
                          {job.company?.name && (
                            <Typography variant="caption" color="text.secondary">
                              {job.company.name}
                            </Typography>
                          )}
                          {job.location?.province?.name && (
                            <>
                              <Typography variant="caption" color="text.disabled">
                                ·
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {job.location.province.name}
                              </Typography>
                            </>
                          )}
                        </Stack>
                      </Box>

                      <Stack alignItems="flex-end" spacing={0.5} sx={{ flexShrink: 0 }}>
                        <Chip
                          label={cfg.label}
                          size="small"
                          sx={{
                            color: statusStyle.color,
                            bgcolor: alpha(statusStyle.color, 0.1),
                            fontWeight: 600,
                            fontSize: '0.7rem',
                            height: 22,
                            '& .MuiChip-label': { px: 1.25 }
                          }}
                        />
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <CalendarToday sx={{ fontSize: 11, color: 'text.disabled' }} />
                          <Typography variant="caption" color="text.secondary">
                            {formatDeadline(job.deadline)}
                          </Typography>
                        </Stack>
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <PeopleAlt sx={{ fontSize: 11, color: 'text.disabled' }} />
                          <Typography variant="caption" color="text.secondary">
                            {job.applyCount ?? 0} ứng viên
                          </Typography>
                        </Stack>
                      </Stack>
                    </Box>
                  );
                })}
              </Stack>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default HRDashboard;
