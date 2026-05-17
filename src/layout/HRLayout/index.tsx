import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  Avatar,
  IconButton,
  Menu,
  MenuItem,
  Divider,
  ListItemIcon,
  Badge,
  Chip,
  Stack,
  Container,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  InputBase,
  Paper
} from '@mui/material';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { jwtDecode } from 'jwt-decode';
import { AccountNotificationItem, getAccountNotifications, markNotificationAsSeen } from 'shared/api/notificationApi';
import {
  Logout,
  Settings,
  Person,
  Notifications,
  Dashboard,
  Search,
  Menu as MenuIcon,
  Tune,
  Work,
  School,
  Event,
  VideoCall,
  RateReview,
  PersonSearch,
  Business,
  Group
} from '@mui/icons-material';
import { alpha } from '@mui/material/styles';
import { useAppSelector } from 'app/store/hooks';
import { useAdminAuth } from 'features/auth';
import DarkModeToggle from 'components/DarkModeToggle';
import apiClient from 'shared/api/client';

const DRAWER_WIDTH = 280;

export default function HRLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { adminLogout } = useAdminAuth();
  const { role, isAuthenticated, accessToken } = useAppSelector((state) => state.adminAuth);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [notificationAnchorEl, setNotificationAnchorEl] = useState<null | HTMLElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifications, setNotifications] = useState<AccountNotificationItem[]>([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [markingSeenId, setMarkingSeenId] = useState<string | null>(null);

  const { data: memberContext } = useQuery({
    queryKey: ['hr-member-context'],
    queryFn: async () => {
      const response = await apiClient.get('/admin/hr/members/me-role');
      return response.data?.data as { role: string; status: string };
    },
    enabled: isAuthenticated && role === 'HR',
    retry: false,
    staleTime: 1000 * 60
  });

  const formatCompanyRole = (memberRole?: string): string => {
    if (!memberRole) return 'Unknown';
    if (memberRole === 'owner') return 'Owner';
    if (memberRole === 'admin') return 'Admin HR';
    if (memberRole === 'member') return 'Member HR';
    return memberRole;
  };

  const companyRoleLabel = formatCompanyRole(memberContext?.role);

  const currentEmail = (() => {
    if (!accessToken) return 'HR account';
    try {
      const decoded = jwtDecode<{ email?: string }>(accessToken);
      return decoded.email ?? 'HR account';
    } catch {
      return 'HR account';
    }
  })();

  // HR Menu - tabs theo yêu cầu
  const menuGroups = [
    {
      id: 'main',
      title: 'Chính',
      items: [
        { title: 'Dashboard', icon: <Dashboard />, path: '/hr/dashboard', color: '#6366f1' },
        { title: 'Việc làm', icon: <Work />, path: '/hr/jobs', color: '#0ea5e9' },
        { title: 'Học bổng', icon: <School />, path: '/hr/scholarships', color: '#f59e0b' },
        { title: 'Tìm ứng viên', icon: <PersonSearch />, path: '/hr/sourcing', color: '#6366f1' }
      ]
    },
    {
      id: 'activities',
      title: 'Hoạt động',
      items: [
        { title: 'Sự kiện', icon: <Event />, path: '/hr/events', color: '#ec4899' },
        { title: 'Phỏng vấn', icon: <VideoCall />, path: '/hr/interviews', color: '#8b5cf6' },
        { title: 'Đánh giá', icon: <RateReview />, path: '/hr/reviews', color: '#f97316' }
      ]
    },
    {
      id: 'management',
      title: 'Quản trị',
      items: [
        { title: 'Hồ sơ công ty', icon: <Business />, path: '/hr/company', color: '#22c55e' },
        { title: 'Thành viên', icon: <Group />, path: '/hr/team', color: '#06b6d4' }
      ]
    }
  ];

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleNotificationMenu = (event: React.MouseEvent<HTMLElement>) => {
    setNotificationAnchorEl(event.currentTarget);
  };

  const handleNotificationClose = () => {
    setNotificationAnchorEl(null);
  };

  const syncNotifications = async () => {
    setLoadingNotifications(true);

    try {
      const response = await getAccountNotifications({ page: 1, limit: 20 });
      setNotifications(response.data ?? []);
    } catch {
      setNotifications([]);
    } finally {
      setLoadingNotifications(false);
    }
  };

  const handleNotificationClick = (notification: AccountNotificationItem) => {
    handleNotificationClose();

    const targetUrl = notification.data?.screen_u_r_l;
    const isUnread = notification.seen_at == null;

    if (isUnread) {
      setMarkingSeenId(notification.id);
      markNotificationAsSeen(notification.job_id || notification.id)
        .catch(() => undefined)
        .finally(() => {
          setMarkingSeenId((current) => (current === notification.id ? null : current));
          setNotifications((currentNotifications) =>
            currentNotifications.map((item) =>
              item.id === notification.id ? { ...item, seen_at: item.seen_at ?? new Date().toISOString() } : item
            )
          );
        });
    }

    if (targetUrl) {
      navigate(targetUrl);
    }
  };

  useEffect(() => {
    let active = true;
    let timerId: number | undefined;

    const pollNotifications = async () => {
      if (!active) {
        return;
      }

      try {
        const response = await getAccountNotifications({ page: 1, limit: 20 });
        if (active) {
          setNotifications(response.data ?? []);
        }
      } catch {
        if (active) {
          setNotifications([]);
        }
      }
    };

    if (!isAuthenticated) {
      return () => {
        active = false;
      };
    }

    void syncNotifications();
    timerId = window.setInterval(() => {
      void pollNotifications();
    }, 10000);

    return () => {
      active = false;
      if (timerId !== undefined) {
        window.clearInterval(timerId);
      }
    };
  }, []);

  const unreadNotificationCount = notifications.filter((notification) => notification.seen_at == null).length;

  const handleLogout = () => {
    adminLogout();
    navigate('/auth/login');
  };

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      {/* Brand */}
      <Box
        sx={{
          px: 3,
          pt: 3,
          pb: 2.5,
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          borderBottom: '1px solid',
          borderColor: 'divider'
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5
          }}
        >
          <Box
            sx={{
              width: 44,
              height: 44,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <Box
              component="img"
              src="/s360.svg"
              alt="Student360"
              sx={{
                width: 40,
                height: 40,
                objectFit: 'contain'
              }}
            />
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <Typography
              variant="h6"
              fontWeight={800}
              sx={{
                lineHeight: 1.1,
                letterSpacing: '-0.2px'
              }}
            >
              Student360
            </Typography>

            <Typography
              variant="caption"
              color="text.secondary"
              fontWeight={500}
              sx={{
                fontSize: '0.72rem',
                lineHeight: 1.2
              }}
            >
              Nhà tuyển dụng
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Navigation */}
      <Box sx={{ flex: 1, overflowY: 'auto', px: 2, pb: 2, mt: 4 }}>
        {menuGroups.map((group) => (
          <Box key={group.id} sx={{ mb: 3 }}>
            <Typography
              variant="caption"
              fontWeight={700}
              color="text.secondary"
              sx={{ px: 2, mb: 1.5, display: 'block', letterSpacing: '0.5px' }}
            >
              {group.title.toUpperCase()}
            </Typography>
            <List disablePadding>
              {group.items.map((item: { title: string; icon: React.ReactNode; path: string; color: string }) => {
                const isSelected = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
                return (
                  <ListItem key={item.title} disablePadding sx={{ mb: 0.5 }}>
                    <ListItemButton
                      selected={isSelected}
                      onClick={() => navigate(item.path)}
                      sx={{
                        borderRadius: 2.5,
                        py: 1.1,
                        px: 1.5,
                        '&.Mui-selected': {
                          bgcolor: alpha(item.color, 0.1),
                          '&:hover': { bgcolor: alpha(item.color, 0.15) }
                        },
                        '&:hover': { bgcolor: 'action.hover' }
                      }}
                    >
                      <ListItemIcon
                        sx={{
                          minWidth: 34,
                          '& svg': { fontSize: '1.2rem' }
                        }}
                      >
                        <Box
                          sx={{
                            width: 32,
                            height: 32,
                            borderRadius: 2,
                            bgcolor: 'transparent',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: isSelected ? item.color : 'text.secondary',
                            transition: 'all 0.15s'
                          }}
                        >
                          {item.icon}
                        </Box>
                      </ListItemIcon>
                      <ListItemText
                        primary={item.title}
                        primaryTypographyProps={{
                          variant: 'body2',
                          fontWeight: isSelected ? 700 : 500,
                          color: isSelected ? item.color : 'text.primary',
                          sx: { transition: 'color 0.15s' }
                        }}
                      />
                    </ListItemButton>
                  </ListItem>
                );
              })}
            </List>
          </Box>
        ))}
      </Box>

      {/* User Card in Sidebar */}
      <Stack sx={{ pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
        <Paper
          elevation={0}
          sx={{
            p: 2,
            bgcolor: 'action.hover',
            borderRadius: 3,
            border: '1px solid',
            borderColor: 'divider',
            display: 'flex',
            alignItems: 'center',
            gap: 1.5
          }}
        >
          <Avatar src={''} sx={{ width: 40, height: 40, border: '2px solid', borderColor: 'divider' }}>
            {role?.charAt(0).toUpperCase() || 'H'}
          </Avatar>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography variant="subtitle2" noWrap fontWeight={700}>
              {currentEmail}
            </Typography>
            <Chip
              size="small"
              label={companyRoleLabel}
              color={memberContext?.role === 'owner' ? 'primary' : 'default'}
              variant="outlined"
              sx={{ mt: 0.75, maxWidth: '100%' }}
            />
          </Box>
          <IconButton size="small" onClick={handleLogout}>
            <Logout fontSize="small" />
          </IconButton>
        </Paper>
      </Stack>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Mobile Sidebar */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', lg: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: DRAWER_WIDTH, border: 'none' }
        }}
      >
        {drawer}
      </Drawer>

      {/* Desktop Sidebar */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', lg: 'block' },
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: DRAWER_WIDTH,
            border: 'none',
            bgcolor: 'transparent'
          }
        }}
        open
      >
        <Paper
          elevation={0}
          sx={{
            height: 'calc(100vh - 32px)',
            m: 2,
            borderRadius: 4,
            overflow: 'hidden',
            boxShadow: 'none',
            border: 'none',
            bgcolor: 'transparent',
            backgroundImage: 'none',
            backdropFilter: 'none',
            WebkitBackdropFilter: 'none'
          }}
        >
          {drawer}
        </Paper>
      </Drawer>

      {/* Main Content */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', width: { lg: `calc(100% - ${DRAWER_WIDTH}px)` } }}>
        {/* Modern Floating Header */}
        <AppBar
          position="sticky"
          elevation={0}
          color="inherit"
          sx={{
            backgroundColor: 'transparent',
            boxShadow: 'none',
            border: 'none',
            pt: 2,
            pb: 1,
            px: 2
          }}
        >
          <Toolbar
            sx={{
              bgcolor: 'background.paper',
              borderRadius: 4,
              boxShadow: 'none',
              border: '1px solid',
              borderColor: 'divider',
              justifyContent: 'space-between',
              minHeight: { xs: 56, sm: 64 }
            }}
          >
            <Stack direction="row" alignItems="center" spacing={1}>
              <IconButton
                color="inherit"
                edge="start"
                onClick={handleDrawerToggle}
                sx={(theme) => ({ lg: 'none', color: 'primary.main', bgcolor: alpha(theme.palette.primary.main, 0.12), borderRadius: 2 })}
              >
                <MenuIcon />
              </IconButton>

              {/* Search Bar */}
              <Box
                sx={{
                  display: { xs: 'none', sm: 'flex' },
                  alignItems: 'center',
                  px: 2,
                  py: 0.75,
                  borderRadius: 3,
                  bgcolor: 'action.hover',
                  border: '1px solid',
                  borderColor: 'divider',
                  width: 300
                }}
              >
                <Search sx={{ color: 'text.secondary', fontSize: 20, mr: 1 }} />
                <InputBase placeholder="Tìm kiếm..." sx={{ fontSize: '0.9rem', width: '100%' }} />
                <Box
                  sx={{
                    border: '1px solid',
                    borderColor: 'grey.300',
                    borderRadius: 1,
                    px: 1,
                    bgcolor: 'background.paper',
                    color: 'text.secondary',
                    fontSize: '0.75rem',
                    fontWeight: 700
                  }}
                >
                  ⌘K
                </Box>
              </Box>
            </Stack>

            {/* Right Actions */}
            <Stack direction="row" alignItems="center" spacing={{ xs: 1, sm: 2 }}>
              <DarkModeToggle />
              <IconButton
                sx={(theme) => ({
                  bgcolor: alpha(theme.palette.secondary.main, 0.12),
                  color: 'secondary.main',
                  borderRadius: 2,
                  '&:hover': { bgcolor: alpha(theme.palette.secondary.main, 0.22) }
                })}
              >
                <Tune fontSize="small" />
              </IconButton>

              <IconButton
                onClick={handleNotificationMenu}
                disabled={loadingNotifications && notifications.length === 0}
                sx={(theme) => ({
                  bgcolor: alpha(theme.palette.primary.main, 0.12),
                  color: 'primary.main',
                  borderRadius: 2,
                  '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.22) }
                })}
              >
                <Badge badgeContent={unreadNotificationCount} color="error" max={99}>
                  <Notifications fontSize="small" />
                </Badge>
              </IconButton>

              <Box
                sx={(theme) => ({
                  height: 48,
                  bgcolor: alpha(theme.palette.primary.main, 0.15),
                  borderRadius: 24,
                  pl: 0.5,
                  pr: 2,
                  py: 0.5,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.28) }
                })}
                onClick={handleMenu}
              >
                <Avatar src={''} sx={{ width: 38, height: 38, border: '2px solid', borderColor: 'divider' }}>
                  {role?.charAt(0).toUpperCase() || 'H'}
                </Avatar>
                <Settings sx={{ color: 'text.secondary', fontSize: 20 }} />
              </Box>
            </Stack>

            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleClose}
              PaperProps={{
                sx: {
                  mt: 1.5,
                  minWidth: 220,
                  borderRadius: 3,
                  boxShadow: 'none',
                  padding: 1
                }
              }}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            >
              <Box sx={{ px: 2, py: 1.5 }}>
                <Typography variant="subtitle1" fontWeight={600}>
                  User Profile
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  HR Settings
                </Typography>
              </Box>
              <Divider sx={{ my: 1 }} />
              <MenuItem onClick={() => navigate('/hr/profile')} sx={{ borderRadius: 2 }}>
                <ListItemIcon>
                  <Person fontSize="small" />
                </ListItemIcon>
                Profile
              </MenuItem>
              <MenuItem onClick={() => navigate('/hr/settings')} sx={{ borderRadius: 2 }}>
                <ListItemIcon>
                  <Settings fontSize="small" />
                </ListItemIcon>
                Account Settings
              </MenuItem>
              <Divider sx={{ my: 1 }} />
              <MenuItem onClick={handleLogout} sx={{ borderRadius: 2, color: 'error.main' }}>
                <ListItemIcon>
                  <Logout fontSize="small" color="error" />
                </ListItemIcon>
                Logout
              </MenuItem>
            </Menu>

            <Menu
              anchorEl={notificationAnchorEl}
              open={Boolean(notificationAnchorEl)}
              onClose={handleNotificationClose}
              PaperProps={{
                sx: {
                  mt: 1.5,
                  minWidth: 360,
                  maxWidth: 420,
                  borderRadius: 3,
                  boxShadow: 'none',
                  p: 0.5
                }
              }}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            >
              <Box sx={{ px: 2, py: 1.5 }}>
                <Typography variant="subtitle1" fontWeight={700}>
                  Notifications
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {loadingNotifications ? 'Loading latest notifications...' : `${unreadNotificationCount} unread`}
                </Typography>
              </Box>
              <Divider sx={{ my: 1 }} />

              {notifications.length === 0 ? (
                <MenuItem disabled sx={{ borderRadius: 2 }}>
                  {loadingNotifications ? 'Loading notifications...' : 'No notifications yet'}
                </MenuItem>
              ) : (
                notifications.map((notification) => {
                  const isUnread = notification.seen_at == null;
                  const isMarkingSeen = markingSeenId === notification.id;
                  const statusLabel = notification.data?.status ? String(notification.data.status).replaceAll('_', ' ') : 'notification';
                  const timestamp = new Date(notification.date_send).toLocaleString();

                  return (
                    <MenuItem
                      key={notification.id}
                      onClick={() => handleNotificationClick(notification)}
                      disabled={isMarkingSeen}
                      sx={{
                        borderRadius: 2,
                        alignItems: 'flex-start',
                        whiteSpace: 'normal',
                        py: 1.25,
                        px: 2,
                        mb: 0.5,
                        bgcolor: isUnread ? (theme) => alpha(theme.palette.primary.main, 0.06) : 'transparent'
                      }}
                    >
                      <Stack spacing={0.5} sx={{ width: '100%' }}>
                        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                          <Typography variant="subtitle2" fontWeight={700} noWrap>
                            {notification.title}
                          </Typography>
                          {isUnread && <Chip label={isMarkingSeen ? 'Saving...' : 'New'} size="small" color="error" sx={{ height: 20 }} />}
                        </Stack>
                        <Typography variant="body2" color="text.secondary">
                          {notification.body}
                        </Typography>
                        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                          <Typography variant="caption" color="text.secondary">
                            {timestamp}
                          </Typography>
                          <Chip label={statusLabel} size="small" variant="outlined" sx={{ textTransform: 'capitalize' }} />
                        </Stack>
                      </Stack>
                    </MenuItem>
                  );
                })
              )}
            </Menu>
          </Toolbar>
        </AppBar>

        {/* Page Content */}
        <Container
          maxWidth="xl"
          sx={{
            flex: 1,
            py: 3,
            px: { xs: 2, sm: 3 }
          }}
        >
          <Outlet />
        </Container>
      </Box>
    </Box>
  );
}
