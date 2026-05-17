import { useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography
} from '@mui/material';
import { People, Newspaper, CalendarMonth, HowToReg, ArrowForward, EditNote, Settings, Event } from '@mui/icons-material';
import { alpha } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
import { useClubDashboard, useManagedClubs } from '../index';

const StatCard = ({
  label,
  value,
  icon,
  color
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: 'primary' | 'secondary' | 'success' | 'warning';
}) => (
  <Card variant="outlined" sx={{ flex: 1, minWidth: 160, borderRadius: 3 }}>
    <CardContent sx={{ p: 2.5 }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.5 }}>
        <Box
          sx={(theme) => ({
            width: 44,
            height: 44,
            borderRadius: 2,
            bgcolor: alpha(theme.palette[color].main, 0.12),
            color: `${color}.main`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          })}
        >
          {icon}
        </Box>
      </Stack>
      <Typography variant="h4" fontWeight={700}>
        {value}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
        {label}
      </Typography>
    </CardContent>
  </Card>
);

const formatDate = (value: string) => new Date(value).toLocaleDateString('vi-VN');

export default function ClubDashboardPage() {
  const navigate = useNavigate();
  const { data: clubs = [], isLoading: clubsLoading } = useManagedClubs();
  const [selectedClubId, setSelectedClubId] = useState<string>('');

  const activeClubId = selectedClubId || clubs[0]?.id || '';
  const { data: dashboard, isLoading: dashboardLoading, isError } = useClubDashboard(activeClubId);

  const isLoading = clubsLoading || dashboardLoading;

  const quickActions = [
    {
      label: 'View Requests',
      icon: <HowToReg />,
      path: `/admin/clubs/${activeClubId}/requests`,
      color: 'primary' as const
    },
    {
      label: 'Edit Form',
      icon: <EditNote />,
      path: `/admin/clubs/${activeClubId}/form`,
      color: 'secondary' as const
    },
    {
      label: 'Manage Events',
      icon: <Event />,
      path: '/admin/events',
      color: 'success' as const
    },
    {
      label: 'Settings',
      icon: <Settings />,
      path: `/admin/clubs/${activeClubId}/settings`,
      color: 'warning' as const
    }
  ];

  return (
    <Stack spacing={3} sx={{ pt: 2 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" spacing={2}>
        <Box>
          <Typography variant="h3" fontWeight={700}>
            Club Dashboard
          </Typography>
          <Typography color="text.secondary">Manage your club — members, content, events, and settings.</Typography>
        </Box>

        {clubs.length > 1 && (
          <FormControl size="small" sx={{ minWidth: 220 }}>
            <InputLabel id="club-switcher-label">Switch Club</InputLabel>
            <Select
              labelId="club-switcher-label"
              label="Switch Club"
              value={activeClubId}
              onChange={(e) => setSelectedClubId(e.target.value)}
            >
              {clubs.map((club) => (
                <MenuItem key={club.id} value={club.id}>
                  {club.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}
      </Stack>

      {isLoading && (
        <Stack alignItems="center" sx={{ py: 6 }}>
          <CircularProgress />
        </Stack>
      )}

      {isError && <Alert severity="error">Failed to load club dashboard. Please try again.</Alert>}

      {!isLoading && !dashboard && !isError && clubs.length === 0 && <Alert severity="info">You are not managing any clubs yet.</Alert>}

      {!isLoading && dashboard && (
        <>
          {/* Club header */}
          <Card variant="outlined" sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Stack direction="row" alignItems="center" spacing={2}>
                <Avatar src={dashboard.club.logoUrl ?? undefined} sx={{ width: 56, height: 56, borderRadius: 2 }}>
                  {dashboard.club.name.charAt(0)}
                </Avatar>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="h5" fontWeight={700} noWrap>
                    {dashboard.club.name}
                  </Typography>
                  <Stack direction="row" spacing={1} sx={{ mt: 0.5 }} flexWrap="wrap" useFlexGap>
                    <Chip size="small" label={dashboard.club.privacyMode} variant="outlined" />
                    <Chip size="small" label={`${dashboard.club.approvalMode} approval`} variant="outlined" color="primary" />
                  </Stack>
                </Box>
              </Stack>
            </CardContent>
          </Card>

          {/* Stats grid */}
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <StatCard label="Total Members" value={dashboard.stats.totalMembers} icon={<People />} color="primary" />
            <StatCard label="Pending Requests" value={dashboard.stats.pendingRequests} icon={<HowToReg />} color="warning" />
            <StatCard label="Total Posts" value={dashboard.stats.totalPosts} icon={<Newspaper />} color="secondary" />
            <StatCard label="Total Events" value={dashboard.stats.totalEvents} icon={<CalendarMonth />} color="success" />
          </Box>

          {/* Quick actions */}
          <Box>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 1.5 }}>
              Quick Actions
            </Typography>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' },
                gap: 1.5
              }}
            >
              {quickActions.map((action) => (
                <Card
                  key={action.label}
                  variant="outlined"
                  sx={{
                    borderRadius: 3,
                    cursor: 'pointer',
                    transition: 'all 0.15s',
                    '&:hover': { borderColor: `${action.color}.main`, bgcolor: 'action.hover' }
                  }}
                  onClick={() => navigate(action.path)}
                >
                  <CardContent sx={{ p: 2, textAlign: 'center' }}>
                    <Box
                      sx={(theme) => ({
                        width: 44,
                        height: 44,
                        borderRadius: 2,
                        bgcolor: alpha(theme.palette[action.color].main, 0.1),
                        color: `${action.color}.main`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mx: 'auto',
                        mb: 1
                      })}
                    >
                      {action.icon}
                    </Box>
                    <Typography variant="body2" fontWeight={600}>
                      {action.label}
                    </Typography>
                  </CardContent>
                </Card>
              ))}
            </Box>
          </Box>

          {/* Recent requests */}
          <Card variant="outlined" sx={{ borderRadius: 3 }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 3, pt: 2.5, pb: 1.5 }}>
              <Typography variant="h6" fontWeight={600}>
                Recent Member Requests
              </Typography>
              <Button size="small" endIcon={<ArrowForward />} onClick={() => navigate(`/admin/clubs/${activeClubId}/requests`)}>
                View All
              </Button>
            </Stack>

            {dashboard.recentRequests.length === 0 ? (
              <Stack alignItems="center" sx={{ py: 4 }}>
                <Typography color="text.secondary">No recent requests</Typography>
              </Stack>
            ) : (
              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small">
                  <TableHead>
                    <TableRow
                      sx={{ '& th': { fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', color: 'text.secondary' } }}
                    >
                      <TableCell>Name</TableCell>
                      <TableCell>University</TableCell>
                      <TableCell>Submitted</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {dashboard.recentRequests.slice(0, 5).map((req) => (
                      <TableRow
                        key={req.id}
                        hover
                        sx={{ cursor: 'pointer' }}
                        onClick={() => navigate(`/admin/clubs/${activeClubId}/requests?requestId=${req.id}`)}
                      >
                        <TableCell>
                          <Stack direction="row" alignItems="center" spacing={1}>
                            <Avatar src={req.user.avatarUrl ?? undefined} sx={{ width: 28, height: 28, fontSize: '0.8rem' }}>
                              {req.user.fullName.charAt(0)}
                            </Avatar>
                            <Typography variant="body2" fontWeight={500}>
                              {req.user.fullName}
                            </Typography>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {req.user.university ?? 'N/A'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {formatDate(req.submittedAt)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={req.status}
                            color={req.status === 'approved' ? 'success' : req.status === 'rejected' ? 'error' : 'warning'}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            )}
          </Card>
        </>
      )}
    </Stack>
  );
}
