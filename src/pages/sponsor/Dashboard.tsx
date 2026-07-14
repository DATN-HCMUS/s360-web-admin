/* eslint-disable @typescript-eslint/no-explicit-any */
import { Grid, Card, CardContent, Typography, Box, Button, Chip, LinearProgress, Avatar, Stack, IconButton, Skeleton } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
import { useEffect, useMemo } from 'react';
import { useScholarships, useOrganizationSummary } from 'services/scholarshipService';
import MainCard from 'components/cards/MainCard';
import { EmojiEvents, TrendingUp, PeopleAlt, AttachMoney, Add, ArrowForward, Schedule, CheckCircle } from '@mui/icons-material';
import { getStudentScholarshipStatusConfig, getScholarshipProgramStatusConfig } from 'utils/statusUtils';
import { useSponsorOrganization } from './useSponsorOrganization';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  trend?: { value: number; label: string };
}

const StatCard = ({ title, value, icon, color, trend }: StatCardProps) => {
  return (
    <MainCard contentSX={{ p: 3 }}>
      <Stack spacing={2}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: `${color}.lighter`,
              color: `${color}.dark`
            }}
          >
            {icon}
          </Box>
          {trend && (
            <Chip
              label={
                <Stack direction="row" spacing={0.5} alignItems="center">
                  <TrendingUp sx={{ fontSize: 14 }} />
                  <Typography variant="caption" fontWeight={600}>
                    {trend.value > 0 ? '+' : ''}
                    {trend.value}%
                  </Typography>
                </Stack>
              }
              size="small"
              sx={{ bgcolor: 'success.lighter', color: 'success.dark', fontWeight: 600 }}
            />
          )}
        </Stack>

        <Stack spacing={0.5}>
          <Typography variant="h3" fontWeight={700}>
            {value}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {title}
          </Typography>
        </Stack>
      </Stack>
    </MainCard>
  );
};

interface ScholarshipItemProps {
  id: string;
  name: string;
  status: 'active' | 'pending' | 'closed';
  applications: number;
  budget: number;
  deadline: string;
}

const ScholarshipItem = ({ id, name, status, applications, budget, deadline }: ScholarshipItemProps) => {
  const navigate = useNavigate();
  const theme = useTheme();

  // Chuyển đổi format ngày từ "DD/MM/YYYY" sang "YYYY-MM-DD" để Javascript có thể parse chính xác
  const parseDate = (dateStr: string) => {
    if (!dateStr) return undefined;
    if (dateStr.includes('/')) {
      const [d, m, y] = dateStr.split('/');
      return new Date(`${y}-${m}-${d}`);
    }
    return new Date(dateStr);
  };

  const statusConfig = getScholarshipProgramStatusConfig(status, parseDate(deadline));

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  return (
    <Card
      sx={{
        mb: 2,
        border: '1px solid',
        borderColor: 'divider',
        boxShadow: 'none',
        transition: 'all 0.2s',
        '&:hover': {
          boxShadow: theme.shadows[4],
          borderColor: 'primary.main'
        },
        cursor: 'pointer'
      }}
      onClick={() => navigate(`/sponsor/scholarships/${id}`)}
    >
      <CardContent>
        <Stack spacing={2}>
          <Stack direction="row" alignItems="start" justifyContent="space-between">
            <Box sx={{ flex: 1 }}>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                {name}
              </Typography>
              <Stack direction="row" spacing={2} alignItems="center">
                <Chip
                  label={statusConfig.label}
                  color={statusConfig.color}
                  size="small"
                  sx={{
                    fontWeight: 600,
                    bgcolor: statusConfig.color === 'default' ? 'grey.300' : `${statusConfig.color}.main`,
                    color: 'common.black'
                  }}
                />
                <Typography variant="body2" color="text.secondary">
                  <Schedule sx={{ fontSize: 16, verticalAlign: 'middle', mr: 0.5 }} />
                  Hạn: {deadline}
                </Typography>
              </Stack>
            </Box>
            <IconButton size="small" color="primary">
              <ArrowForward />
            </IconButton>
          </Stack>

          <Stack direction="row" spacing={4}>
            <Box>
              <Typography variant="caption" color="text.secondary" display="block">
                Số hồ sơ
              </Typography>
              <Typography variant="h6" fontWeight={600}>
                {applications}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary" display="block">
                Ngân sách
              </Typography>
              <Typography variant="h6" fontWeight={600} color="primary.main">
                {formatCurrency(budget)}
              </Typography>
            </Box>
          </Stack>

          <LinearProgress
            variant="determinate"
            value={statusConfig.label === 'Đang mở' ? 65 : statusConfig.label === 'Chờ duyệt' ? 30 : 100}
            sx={{ height: 6, borderRadius: 1 }}
          />
        </Stack>
      </CardContent>
    </Card>
  );
};

export default function SponsorDashboard() {
  const navigate = useNavigate();
  const { providerId, providerName, isLoadingOrganization } = useSponsorOrganization();

  const scholarshipParams = useMemo(
    () => ({
      ...(providerId ? { provider_id: providerId } : providerName ? { provider: providerName } : {}),
      page: 1,
      limit: 50
    }),
    [providerId, providerName]
  );
  const canLoadScholarships = Boolean(providerId || providerName);
  const { data: scholarshipsResult, isLoading: isScholarshipsLoading } = useScholarships(scholarshipParams, {
    enabled: canLoadScholarships
  });
  const scholarships = scholarshipsResult?.items ?? [];

  const { data: orgSummary } = useOrganizationSummary(providerId);

  const computedStats = {
    totalScholarships: orgSummary?.totalScholarships ?? orgSummary?.total_scholarships ?? scholarships.length,
    activeScholarships: orgSummary?.activeScholarships ?? orgSummary?.active_scholarships ?? scholarships.filter((s) => s.isActive).length,
    totalApplications:
      orgSummary?.totalApplications ??
      orgSummary?.total_applications ??
      scholarships.reduce((acc: any, s: any) => acc + (s.applicationCount || 0), 0),
    totalBudget:
      orgSummary?.totalBudget ?? orgSummary?.total_budget ?? scholarships.reduce((acc, s) => acc + (s.amount ?? 0) * (s.quantity ?? 1), 0)
  };

  const mappedScholarships: ScholarshipItemProps[] = scholarships.map((s: any) => ({
    id: String(s.id),
    name: s.name || '',
    status: s.isActive ? 'active' : 'closed',
    applications: (s.applicationCount as number) || 0,
    budget: (s.amount ?? 0) * (s.quantity ?? 1) || 0,
    deadline: s.applicationDeadline ? new Date(s.applicationDeadline).toLocaleDateString('vi-VN') : ''
  }));

  const recentApplications: { id: string; studentName: string; scholarship: string; status: string; time: string }[] = [];
  const recentAppsFromServer = orgSummary?.recentApplications ?? orgSummary?.recent_applications ?? [];
  const recentApplicationsMapped = recentAppsFromServer.map((a: any) => {
    const findStudentName = (item: any) => {
      const u = item.user || item.applicant || item.student || item.account || {};
      const p = u.user_profile || u.userProfile || item.user_profile || item.userProfile || u.profile || {};
      const acc = u.account || item.account || {};
      return (
        p.full_name ||
        p.fullName ||
        acc.fullName ||
        acc.name ||
        u.full_name ||
        u.fullName ||
        u.name ||
        item.user_name ||
        item.student_name ||
        item.applicant_name ||
        item.fullName ||
        item.name ||
        'Sinh viên'
      );
    };

    const studentName = findStudentName(a);

    const scholarshipName = a.scholarship?.name || a.scholarship_name || a.scholarship?.scholarship_name || 'Học bổng';
    const createdAt = a.createdAt || a.created_at || a.application_date || a.created_at || new Date().toISOString();

    return {
      id: a.id || a.student_scholarship_id || '',
      studentName,
      scholarship: scholarshipName,
      status: a.status || a.state || '',
      time: new Date(createdAt).toLocaleString('vi-VN')
    };
  });

  // Debug logs - remove in production
  useEffect(() => {
    console.log('SponsorDashboard debug:', { providerId, orgSummary, scholarshipsResult });
  }, [providerId, orgSummary, scholarshipsResult]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  return (
    <Box>
      {/* Header */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" fontWeight={700} gutterBottom>
            Dashboard Đối Tác
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Tổng quan học bổng và hoạt động của bạn
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} size="large" onClick={() => navigate('/sponsor/create')}>
          Tạo học bổng mới
        </Button>
      </Stack>

      {/* Statistics Cards */}
      <Grid container spacing={3} mb={4}>
        {[
          { title: 'Tổng học bổng', value: computedStats.totalScholarships, icon: <EmojiEvents sx={{ fontSize: 28 }} />, color: 'primary' },
          {
            title: 'Đang hoạt động',
            value: computedStats.activeScholarships,
            icon: <CheckCircle sx={{ fontSize: 28 }} />,
            color: 'success'
          },
          {
            title: 'Hồ sơ nhận được',
            value: computedStats.totalApplications,
            icon: <PeopleAlt sx={{ fontSize: 28 }} />,
            color: 'warning',
            trend: { value: 8, label: 'Tuần này' }
          },
          {
            title: 'Ngân sách đầu tư',
            value: formatCurrency(computedStats.totalBudget).replace('₫', 'Tỷ'),
            icon: <AttachMoney sx={{ fontSize: 28 }} />,
            color: 'info'
          }
        ].map((stat, index) => (
          <Grid key={index} size={{ xs: 12, sm: 6, lg: 3 }}>
            {isScholarshipsLoading || isLoadingOrganization ? (
              <MainCard contentSX={{ p: 3 }}>
                <Stack spacing={2}>
                  <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Skeleton variant="rounded" width={56} height={56} />
                    <Skeleton variant="rounded" width={60} height={24} />
                  </Stack>
                  <Stack spacing={0.5}>
                    <Skeleton width="40%" height={40} />
                    <Skeleton width="60%" />
                  </Stack>
                </Stack>
              </MainCard>
            ) : (
              <StatCard {...(stat as any)} />
            )}
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        {/* Học bổng gần đây */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <MainCard
            title="Học bổng của tôi"
            secondary={
              <Button size="small" endIcon={<ArrowForward />} onClick={() => navigate('/sponsor/scholarships')}>
                Xem tất cả
              </Button>
            }
          >
            <Box sx={{ mt: 2 }}>
              {isScholarshipsLoading || isLoadingOrganization ? (
                Array.from(new Array(3)).map((_, index) => (
                  <Card key={index} sx={{ mb: 2, p: 2, border: '1px solid', borderColor: 'divider' }}>
                    <Stack spacing={2}>
                      <Skeleton width="70%" height={28} />
                      <Stack direction="row" spacing={2}>
                        <Skeleton width={100} height={24} />
                        <Skeleton width={120} height={24} />
                      </Stack>
                      <Stack direction="row" spacing={4}>
                        <Box>
                          <Skeleton width={60} />
                          <Skeleton width={40} height={28} />
                        </Box>
                        <Box>
                          <Skeleton width={80} />
                          <Skeleton width={100} height={28} />
                        </Box>
                      </Stack>
                    </Stack>
                  </Card>
                ))
              ) : !providerId ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography color="text.secondary">Chưa xác định được tổ chức sponsor.</Typography>
                </Box>
              ) : mappedScholarships.length > 0 ? (
                mappedScholarships.map((scholarship) => <ScholarshipItem key={scholarship.id} {...scholarship} />)
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography color="text.secondary">Bạn chưa tạo học bổng nào.</Typography>
                </Box>
              )}
            </Box>
          </MainCard>
        </Grid>

        {/* Hồ sơ gần đây */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <MainCard
            title="Hồ sơ gần đây"
            secondary={
              <Button size="small" endIcon={<ArrowForward />} onClick={() => navigate('/sponsor/applications')}>
                Xem tất cả
              </Button>
            }
          >
            <Stack spacing={2} sx={{ mt: 2 }}>
              {isScholarshipsLoading || isLoadingOrganization
                ? Array.from(new Array(3)).map((_, index) => (
                    <Card key={index} sx={{ p: 2, border: '1px solid', borderColor: 'divider' }}>
                      <Stack direction="row" spacing={1.5} alignItems="start">
                        <Skeleton variant="circular" width={40} height={40} />
                        <Box sx={{ flex: 1 }}>
                          <Skeleton width="60%" />
                          <Skeleton width="40%" />
                          <Skeleton width="30%" height={20} sx={{ mt: 0.5 }} />
                        </Box>
                      </Stack>
                    </Card>
                  ))
                : (recentApplicationsMapped.length ? recentApplicationsMapped : recentApplications).map((app) => (
                    <Card
                      key={app.id}
                      sx={{
                        p: 2,
                        border: '1px solid',
                        borderColor: 'divider',
                        boxShadow: 'none',
                        cursor: 'pointer',
                        '&:hover': { borderColor: 'primary.main' }
                      }}
                      onClick={() => navigate(`/sponsor/applications/${app.id}`)}
                    >
                      <Stack direction="row" spacing={1.5} alignItems="start">
                        <Avatar sx={{ width: 40, height: 40, bgcolor: 'primary.lighter', color: 'primary.dark' }}>
                          {app.studentName.charAt(0)}
                        </Avatar>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography variant="subtitle2" fontWeight={600} noWrap>
                            {app.studentName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" display="block" noWrap>
                            {app.scholarship}
                          </Typography>
                          <Stack direction="row" spacing={1} alignItems="center" mt={0.5}>
                            {(() => {
                              const config = getStudentScholarshipStatusConfig(app.status);
                              return (
                                <Chip
                                  label={config.label}
                                  color={config.color as any}
                                  size="small"
                                  sx={{
                                    height: 20,
                                    bgcolor: config.color === 'default' ? 'grey.300' : `${config.color}.main`,
                                    color: 'common.black',
                                    fontWeight: 600
                                  }}
                                />
                              );
                            })()}
                            <Typography variant="caption" color="text.secondary">
                              {app.time}
                            </Typography>
                          </Stack>
                        </Box>
                      </Stack>
                    </Card>
                  ))}
            </Stack>

            <Button fullWidth variant="outlined" sx={{ mt: 2 }} onClick={() => navigate('/sponsor/applications')}>
              Xét duyệt hồ sơ
            </Button>
          </MainCard>
        </Grid>
      </Grid>
    </Box>
  );
}
