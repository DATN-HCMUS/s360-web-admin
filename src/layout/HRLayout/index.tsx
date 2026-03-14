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
  Stack,
  Container,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  InputBase,
  Paper,
  CircularProgress
} from '@mui/material';
import { Outlet, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { useState } from 'react';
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
  PeopleAlt,
  Event,
  VideoCall,
  RateReview
} from '@mui/icons-material';
import { alpha } from '@mui/material/styles';
import { useAppSelector } from 'redux/hooks';
import { useAdminAuth } from 'hooks/useAdminAuth';
import { useOnboardingStatus } from 'services/onboardingService';
import DarkModeToggle from 'components/DarkModeToggle';

const DRAWER_WIDTH = 280;

export default function HRLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { adminLogout } = useAdminAuth();
  const { role } = useAppSelector((state) => state.adminAuth);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Onboarding guard: redirect unlinked HR users to /onboarding
  const { data: onboardingStatus, isLoading: isCheckingOnboarding } = useOnboardingStatus();
  if (isCheckingOnboarding) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }
  if (onboardingStatus?.isLinked === false) {
    return <Navigate to="/onboarding" replace />;
  }

  // HR Menu - tabs theo yêu cầu
  const menuGroups = [
    {
      id: 'main',
      title: 'Chính',
      items: [
        { title: 'Dashboard', icon: <Dashboard />, path: '/hr/dashboard', color: '#6366f1' },
        { title: 'Việc làm', icon: <Work />, path: '/hr/jobs', color: '#0ea5e9' },
        { title: 'Học bổng', icon: <School />, path: '/hr/scholarships', color: '#f59e0b' },
        { title: 'Ứng viên', icon: <PeopleAlt />, path: '/hr/candidates', color: '#10b981' }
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
    }
  ];

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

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
          sx={(theme) => ({
            width: 40,
            height: 40,
            borderRadius: 2.5,
            background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'common.white',
            fontWeight: 800,
            fontSize: '1rem',
            letterSpacing: '-0.5px',
            boxShadow: `0 4px 12px 0 ${alpha(theme.palette.primary.main, 0.45)}`,
            flexShrink: 0
          })}
        >
          S3
        </Box>
        <Box>
          <Typography variant="h6" fontWeight={800} sx={{ lineHeight: 1.15, letterSpacing: '-0.3px' }}>
            Student360
          </Typography>
          <Typography variant="caption" color="text.secondary" fontWeight={500} sx={{ fontSize: '0.72rem' }}>
            Nhà tuyển dụng
          </Typography>
        </Box>
      </Box>

      {/* Navigation */}
      <Box sx={{ flex: 1, overflowY: 'auto', px: 2, pb: 2 }}>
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
                            bgcolor: isSelected ? alpha(item.color, 0.15) : 'transparent',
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
      <Box sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider' }}>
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
              HR Admin
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap display="block" sx={{ textTransform: 'capitalize' }}>
              Nhà tuyển dụng
            </Typography>
          </Box>
          <IconButton size="small" onClick={handleLogout}>
            <Logout fontSize="small" />
          </IconButton>
        </Paper>
      </Box>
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
              boxShadow: '0 1px 6px rgba(0,0,0,0.08)',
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
                sx={(theme) => ({
                  bgcolor: alpha(theme.palette.primary.main, 0.12),
                  color: 'primary.main',
                  borderRadius: 2,
                  '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.22) }
                })}
              >
                <Badge badgeContent={4} color="error" variant="dot">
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
                  boxShadow: 'var(--shadow-md)',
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
