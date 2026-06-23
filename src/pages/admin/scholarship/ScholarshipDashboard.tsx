/* eslint-disable @typescript-eslint/no-explicit-any, react-hooks/exhaustive-deps */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Grid, Typography, Card, CardContent, Box, Stack, Chip, LinearProgress, Avatar } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { School, Business, TrendingUp, CheckCircle, PendingActions, AttachMoney, People } from '@mui/icons-material';
import MainCard from 'components/cards/MainCard';
import { gridSpacing } from 'config/constants';
import { getScholarshipProgramStatusConfig } from 'utils/statusUtils';

// Mock data
const mockStats = {
  totalScholarships: 245,
  activeScholarships: 48,
  totalApplications: 1823,
  approvalRate: 68.5,
  totalPartners: 42,
  totalAmount: 15600000000, // VND
  pendingApproval: 12,
  thisMonthApplications: 342
};

const mockRecentScholarships = [
  {
    id: 1,
    name: 'Học bổng FPT Technology Excellence 2026',
    sponsor: 'FPT Corporation',
    amount: 50000000,
    slots: 20,
    applications: 145,
    status: 'PENDING_APPROVAL',
    createdAt: '2026-03-05'
  },
  {
    id: 2,
    name: 'Học bổng Viettel Tài năng trẻ',
    sponsor: 'Viettel Group',
    amount: 30000000,
    slots: 30,
    applications: 289,
    status: 'APPROVED',
    createdAt: '2026-03-01'
  },
  {
    id: 3,
    name: 'Học bổng VinGroup AI & ML',
    sponsor: 'VinGroup',
    amount: 100000000,
    slots: 10,
    applications: 78,
    status: 'OPEN',
    createdAt: '2026-02-28',
    endDate: '2026-03-31'
  }
];

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  color: string;
  trend?: number;
}

const StatCard = ({ title, value, subtitle, icon, color, trend }: StatCardProps) => {
  return (
    <Card
      sx={{
        background: `linear-gradient(135deg, ${color}15 0%, ${color}05 100%)`,
        border: `1px solid ${color}30`,
        height: '100%'
      }}
    >
      <CardContent>
        <Stack direction="row" spacing={2} alignItems="flex-start" justifyContent="space-between">
          <Box sx={{ flex: 1 }}>
            <Typography variant="body2" color="text.secondary" gutterBottom fontWeight={500}>
              {title}
            </Typography>
            <Typography variant="h3" fontWeight={700} sx={{ mb: 0.5 }}>
              {value}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary">
                {subtitle}
              </Typography>
            )}
            {trend !== undefined && (
              <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mt: 1 }}>
                <TrendingUp sx={{ fontSize: 16, color: trend > 0 ? 'success.main' : 'error.main' }} />
                <Typography variant="caption" color={trend > 0 ? 'success.main' : 'error.main'} fontWeight={600}>
                  {trend > 0 ? '+' : ''}
                  {trend}% so với tháng trước
                </Typography>
              </Stack>
            )}
          </Box>
          <Avatar
            sx={{
              bgcolor: color,
              width: 56,
              height: 56
            }}
          >
            {icon}
          </Avatar>
        </Stack>
      </CardContent>
    </Card>
  );
};

const getStatusChip = (status: string, deadline?: string, theme?: any) => {
  const config = getScholarshipProgramStatusConfig(status, deadline);
  return (
    <Chip
      label={config.label}
      color={config.color as any}
      size="small"
      sx={{
        fontWeight: 600,
        color: ['warning', 'info', 'success', 'error'].includes(config.color) ? theme.palette[config.color as 'primary'].dark : 'inherit'
      }}
    />
  );
};

const ScholarshipDashboard = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [isLoading, setLoading] = useState(true);

  useEffect(() => {
    console.log(isLoading ? 'Loading scholarship data...' : 'Scholarship data loaded');
    setLoading(false);
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  return (
    <Grid container spacing={gridSpacing}>
      {/* Header */}
      <Grid size={12}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="h3" gutterBottom sx={{ color: theme.palette.primary.main, fontWeight: 700 }}>
              Quản lý Học bổng
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Tổng quan hệ thống học bổng và hồ sơ ứng tuyển
            </Typography>
          </Box>
        </Stack>
      </Grid>

      {/* Statistics Cards */}
      <Grid size={12}>
        <Grid container spacing={gridSpacing}>
          <Grid size={{ lg: 3, md: 6, sm: 6, xs: 12 }}>
            <StatCard
              title="Tổng số học bổng"
              value={mockStats.totalScholarships}
              subtitle="Tất cả các chương trình"
              icon={<School />}
              color={theme.palette.primary.main}
              trend={12}
            />
          </Grid>
          <Grid size={{ lg: 3, md: 6, sm: 6, xs: 12 }}>
            <StatCard
              title="Đang hoạt động"
              value={mockStats.activeScholarships}
              subtitle="Học bổng đang mở đăng ký"
              icon={<CheckCircle />}
              color={theme.palette.success.main}
            />
          </Grid>
          <Grid size={{ lg: 3, md: 6, sm: 6, xs: 12 }}>
            <StatCard
              title="Hồ sơ ứng tuyển"
              value={mockStats.totalApplications}
              subtitle={`+${mockStats.thisMonthApplications} trong tháng này`}
              icon={<People />}
              color={theme.palette.info.main}
              trend={23}
            />
          </Grid>
          <Grid size={{ lg: 3, md: 6, sm: 6, xs: 12 }}>
            <StatCard
              title="Đối tác tài trợ"
              value={mockStats.totalPartners}
              subtitle="Doanh nghiệp & Nhà trường"
              icon={<Business />}
              color={theme.palette.secondary.main}
            />
          </Grid>
        </Grid>
      </Grid>

      {/* Additional Stats Row */}
      <Grid size={12}>
        <Grid container spacing={gridSpacing}>
          <Grid size={{ lg: 4, xs: 12 }}>
            <MainCard>
              <Stack spacing={2}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="h4" fontWeight={600}>
                    Tỷ lệ trúng tuyển
                  </Typography>
                  <Chip label={`${mockStats.approvalRate}%`} color="success" size="small" sx={{ fontWeight: 700 }} />
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={mockStats.approvalRate}
                  sx={{
                    height: 10,
                    borderRadius: 5,
                    bgcolor: theme.palette.grey[200],
                    '& .MuiLinearProgress-bar': {
                      borderRadius: 5,
                      background: `linear-gradient(90deg, ${theme.palette.success.main} 0%, ${theme.palette.success.light} 100%)`
                    }
                  }}
                />
                <Typography variant="caption" color="text.secondary">
                  {Math.round((mockStats.totalApplications * mockStats.approvalRate) / 100)} sinh viên đã được duyệt
                </Typography>
              </Stack>
            </MainCard>
          </Grid>

          <Grid size={{ lg: 4, xs: 12 }}>
            <MainCard>
              <Stack spacing={2}>
                <Typography variant="h4" fontWeight={600}>
                  Tổng giá trị học bổng
                </Typography>
                <Typography variant="h3" color="primary.main" fontWeight={700}>
                  {formatCurrency(mockStats.totalAmount)}
                </Typography>
                <Stack direction="row" spacing={1} alignItems="center">
                  <AttachMoney sx={{ fontSize: 18, color: theme.palette.success.main }} />
                  <Typography variant="caption" color="text.secondary">
                    Giá trị đã cam kết từ các đối tác
                  </Typography>
                </Stack>
              </Stack>
            </MainCard>
          </Grid>

          <Grid size={{ lg: 4, xs: 12 }}>
            <MainCard>
              <Stack spacing={2}>
                <Typography variant="h4" fontWeight={600}>
                  Chờ phê duyệt
                </Typography>
                <Stack direction="row" spacing={2} alignItems="center">
                  <Avatar
                    sx={{
                      bgcolor: theme.palette.warning.light,
                      color: theme.palette.warning.dark,
                      width: 48,
                      height: 48
                    }}
                  >
                    <PendingActions />
                  </Avatar>
                  <Box>
                    <Typography variant="h3" fontWeight={700}>
                      {mockStats.pendingApproval}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Chương trình học bổng mới
                    </Typography>
                  </Box>
                </Stack>
              </Stack>
            </MainCard>
          </Grid>
        </Grid>
      </Grid>

      {/* Recent Scholarships Table */}
      <Grid size={12}>
        <MainCard title="Học bổng gần đây">
          <Box sx={{ overflowX: 'auto' }}>
            <Box
              component="table"
              sx={{
                width: '100%',
                borderCollapse: 'collapse',
                '& th': {
                  textAlign: 'left',
                  padding: '12px 16px',
                  backgroundColor: theme.palette.grey[100],
                  borderBottom: `2px solid ${theme.palette.divider}`,
                  fontWeight: 600,
                  color: theme.palette.text.secondary,
                  fontSize: '0.875rem'
                },
                '& td': {
                  padding: '16px',
                  borderBottom: `1px solid ${theme.palette.divider}`
                },
                '& tbody tr:hover': {
                  backgroundColor: theme.palette.action.hover
                }
              }}
            >
              <thead>
                <tr>
                  <th>Tên học bổng</th>
                  <th>Nhà tài trợ</th>
                  <th>Giá trị</th>
                  <th>Số suất</th>
                  <th>Hồ sơ</th>
                  <th>Trạng thái</th>
                  <th>Ngày tạo</th>
                </tr>
              </thead>
              <tbody>
                {mockRecentScholarships.map((scholarship) => (
                  <tr key={scholarship.id} onClick={() => navigate(`/admin/scholarships/${scholarship.id}`)} style={{ cursor: 'pointer' }}>
                    <td>
                      <Typography variant="body2" fontWeight={600}>
                        {scholarship.name}
                      </Typography>
                    </td>
                    <td>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Business sx={{ fontSize: 16, color: theme.palette.text.secondary }} />
                        <Typography variant="body2">{scholarship.sponsor}</Typography>
                      </Stack>
                    </td>
                    <td>
                      <Typography variant="body2" fontWeight={600} color="primary.main">
                        {formatCurrency(scholarship.amount)}
                      </Typography>
                    </td>
                    <td>
                      <Typography variant="body2">{scholarship.slots} suất</Typography>
                    </td>
                    <td>
                      <Chip label={`${scholarship.applications} hồ sơ`} size="small" variant="outlined" color="info" />
                    </td>
                    <td>{getStatusChip(scholarship.status, (scholarship as any).endDate, theme)}</td>
                    <td>
                      <Typography variant="body2" color="text.secondary">
                        {new Date(scholarship.createdAt).toLocaleDateString('vi-VN')}
                      </Typography>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Box>
          </Box>
        </MainCard>
      </Grid>
    </Grid>
  );
};

export default ScholarshipDashboard;
