/* eslint-disable @typescript-eslint/no-explicit-any */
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
  Stack,
  Chip,
  Container,
  Paper,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import {
  Logout,
  Shield,
  Comment,
  Flag,
  Article,
  CheckCircle,
  Settings,
  Menu as MenuIcon,
  Dashboard,
  Gavel,
  History,
  WorkOutline
} from '@mui/icons-material';
import { useAppSelector } from 'app/store/hooks';
import { useAdminAuth } from 'features/auth';
import DarkModeToggle from 'components/DarkModeToggle';

const LEFT_DRAWER_WIDTH = 260;
const RIGHT_DRAWER_WIDTH = 300;

export default function ModLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { adminLogout } = useAdminAuth();

  const { role } = useAppSelector((state) => state.adminAuth);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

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

  const menuItems = [
    { type: 'header', title: 'Start' },
    { icon: <Dashboard />, label: 'Dashboard', path: '/mod/dashboard' },
    { type: 'header', title: 'Queues' },
    { icon: <WorkOutline />, label: 'Job Queue', path: '/mod/jobs', count: 0, color: 'primary.main' },
    { icon: <CheckCircle />, label: 'Appeals Queue', path: '/mod/appeals', count: 0, color: 'warning.main' },
    { icon: <Article />, label: 'Post Queue', path: '/mod/posts', count: 24, color: 'info.main' },
    { icon: <Comment />, label: 'Comment Queue', path: '/mod/comments', count: 12, color: 'warning.main' },
    { icon: <Flag />, label: 'Reports', path: '/mod/reports', count: 8, color: 'error.main' },
    { type: 'header', title: 'Tools' },
    { icon: <Gavel />, label: 'Action Logs', path: '/mod/logs' },
    { icon: <History />, label: 'History', path: '/mod/history' }
  ];

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'background.paper' }}>
      <Box sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: 3,
            bgcolor: 'success.main',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'common.white',
            boxShadow: 'none'
          }}
        >
          <Shield sx={{ fontSize: '1.4rem' }} />
        </Box>
        <Box>
          <Typography variant="h6" fontWeight={700} sx={{ lineHeight: 1.2 }}>
            MOD HUB
          </Typography>
          <Typography variant="caption" color="text.secondary" fontWeight={500}>
            Content Safety
          </Typography>
        </Box>
      </Box>

      <List sx={{ px: 2 }}>
        {menuItems.map((item, index) => {
          if (item.type === 'header') {
            return (
              <Typography
                key={index}
                variant="caption"
                fontWeight={700}
                color="text.secondary"
                sx={{ px: 2, mt: 2, mb: 1, display: 'block', letterSpacing: '0.5px' }}
              >
                {(item.title || '').toUpperCase()}
              </Typography>
            );
          }

          if (!item.path) return null;

          return (
            <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                selected={location.pathname === item.path}
                onClick={() => navigate(item.path)}
                sx={{
                  borderRadius: 3,
                  py: 1,
                  '&.Mui-selected': {
                    bgcolor: (theme: any) => alpha(theme.palette.success.main, 0.12),
                    color: 'success.main',
                    '& .MuiListItemIcon-root': { color: 'success.main' },
                    '&:hover': { bgcolor: (theme: any) => alpha(theme.palette.success.main, 0.22) }
                  },
                  '&:hover': { bgcolor: 'action.hover' }
                }}
              >
                <ListItemIcon sx={{ minWidth: 36, color: location.pathname === item.path ? 'inherit' : 'text.secondary' }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{ fontWeight: location.pathname === item.path ? 600 : 500, variant: 'body2' }}
                />
                {item.count && (
                  <Chip
                    label={item.count}
                    size="small"
                    sx={{
                      height: 20,
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      bgcolor: item.color,
                      color: 'common.white'
                    }}
                  />
                )}
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Stack sx={{ mt: 'auto', p: 2 }}>
        <Paper variant="outlined" sx={{ p: 2, borderRadius: 3, bgcolor: 'action.hover', borderStyle: 'dashed' }}>
          <Typography variant="subtitle2" fontWeight={700}>
            Queue Status
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Processing speed: <strong>High</strong>
          </Typography>
          <Stack sx={{ mt: 1.5, height: 4, bgcolor: 'action.selected', borderRadius: 2, overflow: 'hidden' }}>
            <Box sx={{ width: '80%', height: '100%', bgcolor: 'success.main' }} />
          </Stack>
        </Paper>
      </Stack>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Sidebar Navigation */}
      <Box component="nav" sx={{ width: { lg: LEFT_DRAWER_WIDTH }, flexShrink: { lg: 0 } }}>
        {/* Mobile */}
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', lg: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: LEFT_DRAWER_WIDTH, border: 'none' }
          }}
        >
          {drawerContent}
        </Drawer>

        {/* Desktop */}
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', lg: 'block' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: LEFT_DRAWER_WIDTH,
              border: 'none',
              borderRight: '1px solid',
              borderColor: 'divider'
            }
          }}
          open
        >
          {drawerContent}
        </Drawer>
      </Box>

      {/* Main Layout Area */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', width: { lg: `calc(100% - ${LEFT_DRAWER_WIDTH}px)` } }}>
        <AppBar
          position="sticky"
          elevation={0}
          color="inherit"
          sx={{
            bgcolor: 'background.paper',
            borderBottom: '1px solid',
            borderColor: 'divider'
          }}
        >
          <Toolbar sx={{ minHeight: { xs: 64, sm: 70 } }}>
            <IconButton color="inherit" edge="start" onClick={handleDrawerToggle} sx={{ mr: 2, display: { lg: 'none' } }}>
              <MenuIcon />
            </IconButton>

            <Box sx={{ flex: 1 }}>
              <Typography variant="h6" fontWeight={700}>
                {menuItems.find((i) => i.path === location.pathname)?.label || 'Moderator Hub'}
              </Typography>
            </Box>

            <Stack direction="row" spacing={1.5} alignItems="center">
              <Stack direction="row" alignItems="center" spacing={1} sx={{ display: { xs: 'none', md: 'flex' }, mr: 2 }}>
                <Chip icon={<CheckCircle />} label="156 Resolved Today" color="success" size="small" variant="outlined" />
              </Stack>
              <DarkModeToggle />
              <Avatar
                src={''}
                sx={{ width: 40, height: 40, border: '2px solid', borderColor: 'divider', cursor: 'pointer' }}
                onClick={handleMenu}
              >
                {role?.charAt(0).toUpperCase() || 'M'}
              </Avatar>
            </Stack>

            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleClose}
              PaperProps={{ sx: { mt: 1.5, minWidth: 200, borderRadius: 3 } }}
            >
              <MenuItem onClick={() => navigate('/mod/permission-demo')}>
                <ListItemIcon>
                  <Settings fontSize="small" />
                </ListItemIcon>
                Permission Test
              </MenuItem>
              <Divider />
              <MenuItem onClick={handleLogout}>
                <ListItemIcon>
                  <Logout fontSize="small" />
                </ListItemIcon>
                Logout
              </MenuItem>
            </Menu>
          </Toolbar>
        </AppBar>

        {/* Content Area with Right Sidebar */}
        <Box sx={{ display: 'flex', flex: 1 }}>
          <Container maxWidth="xl" sx={{ flex: 1, py: 3, px: { xs: 2, sm: 3 } }}>
            <Outlet />
          </Container>

          {/* Right Sidebar Stats - Desktop Only */}
          <Box
            component="aside"
            sx={{
              width: RIGHT_DRAWER_WIDTH,
              borderLeft: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.paper',
              display: { xs: 'none', xl: 'block' }, // Only show on very large screens or adjust to lg
              p: 3,
              overflowY: 'auto'
            }}
          >
            <Typography variant="subtitle1" fontWeight={700} gutterBottom>
              Activity Overview
            </Typography>
            <Stack spacing={2} sx={{ mt: 2 }}>
              <Paper
                variant="outlined"
                sx={(theme) => ({
                  p: 2,
                  borderRadius: 3,
                  borderColor: alpha(theme.palette.info.main, 0.35),
                  bgcolor: alpha(theme.palette.info.main, 0.12)
                })}
              >
                <Stack direction="row" justifyContent="space-between">
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Pending
                    </Typography>
                    <Typography variant="h4" fontWeight={700} color="info.main">
                      24
                    </Typography>
                  </Box>
                  <Article color="info" />
                </Stack>
              </Paper>
              <Paper
                variant="outlined"
                sx={(theme) => ({
                  p: 2,
                  borderRadius: 3,
                  borderColor: alpha(theme.palette.warning.main, 0.35),
                  bgcolor: alpha(theme.palette.warning.main, 0.12)
                })}
              >
                <Stack direction="row" justifyContent="space-between">
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Flagged
                    </Typography>
                    <Typography variant="h4" fontWeight={700} color="warning.main">
                      8
                    </Typography>
                  </Box>
                  <Flag color="warning" />
                </Stack>
              </Paper>
              <Paper
                variant="outlined"
                sx={(theme) => ({
                  p: 2,
                  borderRadius: 3,
                  borderColor: alpha(theme.palette.success.main, 0.35),
                  bgcolor: alpha(theme.palette.success.main, 0.12)
                })}
              >
                <Stack direction="row" justifyContent="space-between">
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Resolved
                    </Typography>
                    <Typography variant="h4" fontWeight={700} color="success.main">
                      156
                    </Typography>
                  </Box>
                  <CheckCircle color="success" />
                </Stack>
              </Paper>
            </Stack>

            <Divider sx={{ my: 4 }} />

            <Typography variant="subtitle1" fontWeight={700} gutterBottom>
              Online Mods (4)
            </Typography>
            <Stack spacing={1.5} sx={{ mt: 2 }}>
              {[1, 2, 3, 4].map((i) => (
                <Stack key={i} direction="row" alignItems="center" spacing={1}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'success.main' }} />
                  <Avatar sx={{ width: 24, height: 24 }} />
                  <Typography variant="body2">Moderator {i}</Typography>
                </Stack>
              ))}
            </Stack>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
