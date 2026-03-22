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
  Chip,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Container,
  Stack,
  Paper
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { Logout, Menu as MenuIcon, Dashboard, Group, BarChart, Settings, FolderOpen } from '@mui/icons-material';
import { useAppSelector } from 'app/store/hooks';
import { useAdminAuth } from 'features/auth';
import DarkModeToggle from 'components/DarkModeToggle';

const DRAWER_WIDTH = 280;

export default function ManagerLayout() {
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
    { icon: <Dashboard />, label: 'Dashboard', path: '/manager/dashboard', color: '#667eea' },
    { icon: <Group />, label: 'Team Management', path: '/manager/team', color: '#f093fb' },
    { icon: <FolderOpen />, label: 'Projects', path: '/manager/content', color: '#4facfe' },
    { icon: <BarChart />, label: 'Analytics', path: '/manager/analytics', color: '#43e97b' }
  ];

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'background.paper' }}>
      {/* Sidebar Header */}
      <Stack sx={{ p: 3, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: 3,
              bgcolor: 'secondary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'common.white',
              fontWeight: 'bold',
              fontSize: '1.25rem',
              boxShadow: 'none'
            }}
          >
            M
          </Box>
          <Box>
            <Typography variant="h6" fontWeight={600}>
              Manager
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Team Portal
            </Typography>
          </Box>
        </Stack>
      </Stack>

      {/* Navigation Menu */}
      <List sx={{ flex: 1, py: 2, px: 2 }}>
        {menuItems.map((item) => {
          const isSelected = location.pathname === item.path;
          return (
            <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                selected={isSelected}
                onClick={() => navigate(item.path)}
                sx={{
                  borderRadius: 3,
                  py: 1.5,
                  '&.Mui-selected': {
                    bgcolor: (theme: any) => alpha(theme.palette.primary.main, 0.12),
                    color: 'primary.main',
                    '& .MuiListItemIcon-root': {
                      color: 'primary.main'
                    },
                    '&:hover': {
                      bgcolor: (theme: any) => alpha(theme.palette.primary.main, 0.2)
                    }
                  },
                  '&:hover': {
                    bgcolor: 'action.hover'
                  }
                }}
              >
                <ListItemIcon sx={{ minWidth: 40, color: isSelected ? item.color : 'text.secondary' }}>{item.icon}</ListItemIcon>
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{
                    fontSize: '0.9375rem',
                    fontWeight: isSelected ? 600 : 400
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      {/* Sidebar Footer */}
      <Stack sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider' }}>
        <Paper
          elevation={0}
          sx={(theme) => ({
            p: 2,
            borderRadius: 3,
            bgcolor: alpha(theme.palette.primary.main, 0.12),
            border: '1px solid',
            borderColor: alpha(theme.palette.primary.main, 0.3)
          })}
        >
          <Typography variant="caption" color="primary.main" fontWeight={600}>
            Active Role
          </Typography>
          <Typography variant="body2" fontWeight={600} sx={{ mt: 0.5 }}>
            {role?.toUpperCase()}
          </Typography>
          <Chip label={`Admin permissions`} size="small" sx={{ mt: 1, height: 20, fontSize: '0.7rem' }} />
        </Paper>
      </Stack>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Sidebar */}
      <Box component="nav" sx={{ width: { sm: DRAWER_WIDTH }, flexShrink: { sm: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: DRAWER_WIDTH, border: 'none' }
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: DRAWER_WIDTH,
              border: 'none',
              borderRight: '1px solid',
              borderColor: 'divider'
            }
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      {/* Main Content */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <AppBar
          position="sticky"
          elevation={0}
          sx={{
            bgcolor: 'background.paper',
            color: 'text.primary',
            borderBottom: '1px solid',
            borderColor: 'divider'
          }}
        >
          <Toolbar sx={{ minHeight: { xs: 64, sm: 70 } }}>
            <IconButton color="inherit" edge="start" onClick={handleDrawerToggle} sx={{ mr: 2, display: { sm: 'none' } }}>
              <MenuIcon />
            </IconButton>

            <Box sx={{ flex: 1 }}>
              <Typography variant="h6" fontWeight={600}>
                Manager Dashboard
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Manage your team and projects
              </Typography>
            </Box>

            <Stack direction="row" spacing={2} alignItems="center">
              <DarkModeToggle />
              <Box sx={{ textAlign: 'right', display: { xs: 'none', sm: 'block' } }}>
                <Typography variant="body2" fontWeight={600}>
                  Manager Admin
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Manager
                </Typography>
              </Box>
              <Avatar
                src={''}
                alt={'Manager Admin'}
                onClick={handleMenu}
                sx={{
                  width: 40,
                  height: 40,
                  cursor: 'pointer',
                  border: '2px solid',
                  borderColor: 'primary.main'
                }}
              >
                {role?.charAt(0).toUpperCase() || 'M'}
              </Avatar>
            </Stack>

            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleClose}
              PaperProps={{
                sx: {
                  mt: 1.5,
                  minWidth: 200,
                  borderRadius: 3,
                  boxShadow: 'none'
                }
              }}
            >
              <MenuItem onClick={() => navigate('/manager/permission-demo')}>
                <ListItemIcon>
                  <Settings fontSize="small" />
                </ListItemIcon>
                Permission Demo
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

        {/* Content */}
        <Container
          maxWidth="xl"
          sx={{
            flex: 1,
            py: { xs: 2, sm: 4 },
            px: { xs: 2, sm: 3 }
          }}
        >
          <Outlet />
        </Container>

        {/* Footer */}
        <Box
          sx={{
            py: 2.5,
            px: 3,
            bgcolor: 'background.paper',
            borderTop: '1px solid',
            borderColor: 'divider'
          }}
        >
          <Container maxWidth="xl">
            <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" spacing={1}>
              <Typography variant="body2" color="text.secondary">
                © 2026 Manager Portal
              </Typography>
              <Typography variant="caption" color="text.secondary">
                v1.0.0
              </Typography>
            </Stack>
          </Container>
        </Box>
      </Box>
    </Box>
  );
}
