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
  Badge,
  Stack,
  Chip,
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
import { useState } from 'react';
import {
  Logout,
  Settings,
  Person,
  Notifications,
  Dashboard,
  Assessment,
  People,
  Search,
  Menu as MenuIcon,
  ShoppingCart,
  Description,
  Tune,
  LocalOffer,
  Mail,
  Chat,
  Assignment,
  Folder,
  Business,
  WorkOutline,
  Hub
} from '@mui/icons-material';
import { alpha } from '@mui/material/styles';
import { useAppSelector } from 'app/store/hooks';
import { useAdminAuth } from 'features/auth';
import DarkModeToggle from 'components/DarkModeToggle';

const DRAWER_WIDTH = 280;

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { adminLogout } = useAdminAuth();
  const { role } = useAppSelector((state) => state.adminAuth);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Realistic Admin Menu
  const menuGroups = [
    {
      id: 'dashboard',
      title: 'Dashboard',
      items: [
        { title: 'Overview', icon: <Dashboard />, path: '/admin/dashboard' },
        { title: 'Analytics', icon: <Assessment />, path: '/admin/analytics' }
      ]
    },
    {
      id: 'management',
      title: 'Management',
      items: [
        { title: 'Users', icon: <People />, path: '/admin/users' },
        { title: 'Company Reviews', icon: <Business />, path: '/admin/companies/review' },
        { title: 'Provision Accounts', icon: <Person />, path: '/admin/companies/provision' },
        { title: 'Job Moderation', icon: <WorkOutline />, path: '/admin/moderation/jobs' },
        { title: 'Skills', icon: <Hub />, path: '/admin/skills' },
        { title: 'Master Data', icon: <Tune />, path: '/admin/master-data/job-industries' },
        { title: 'Products', icon: <LocalOffer />, path: '/admin/products' },
        { title: 'Orders', icon: <ShoppingCart />, path: '/admin/orders' }
      ]
    },
    {
      id: 'apps',
      title: 'Apps',
      items: [
        { title: 'Mail', icon: <Mail />, path: '/admin/mail' },
        { title: 'Chat', icon: <Chat />, path: '/admin/chat' },
        { title: 'Tasks', icon: <Assignment />, path: '/admin/tasks' }
      ]
    },
    {
      id: 'other',
      title: 'Other',
      items: [
        { title: 'Files', icon: <Folder />, path: '/admin/files' },
        { title: 'Reports', icon: <Description />, path: '/admin/reports' }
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
      <Box sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: 3,
            bgcolor: 'primary.main',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'common.white',
            fontWeight: 'bold',
            fontSize: '1.2rem',
            boxShadow: 'none'
          }}
        >
          B
        </Box>
        <Box>
          <Typography variant="h6" fontWeight={700} sx={{ lineHeight: 1.2 }}>
            BERRY
          </Typography>
          <Typography variant="caption" color="text.secondary" fontWeight={500}>
            v3.5.0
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
              {group.items.map((item) => {
                const isSelected = location.pathname === item.path;
                return (
                  <ListItem key={item.title} disablePadding sx={{ mb: 0.5 }}>
                    <ListItemButton
                      selected={isSelected}
                      onClick={() => navigate(item.path)}
                      sx={{
                        borderRadius: 3,
                        py: 1.25,
                        '&.Mui-selected': {
                          bgcolor: (theme: any) => alpha(theme.palette.primary.main, 0.12),
                          color: 'primary.main',
                          '& .MuiListItemIcon-root': {
                            color: 'primary.main'
                          },
                          '&:hover': {
                            bgcolor: (theme: any) => alpha(theme.palette.primary.main, 0.22)
                          }
                        },
                        '&:hover': {
                          bgcolor: 'action.hover'
                        }
                      }}
                    >
                      <ListItemIcon
                        sx={{
                          minWidth: 36,
                          color: isSelected ? 'primary.main' : 'text.secondary',
                          '& svg': { fontSize: '1.3rem' }
                        }}
                      >
                        {item.icon}
                      </ListItemIcon>
                      <ListItemText
                        primary={item.title}
                        primaryTypographyProps={{
                          variant: 'body2',
                          fontWeight: isSelected ? 600 : 500
                        }}
                      />
                      {item.title === 'Mail' && <Chip label="2" size="small" color="secondary" sx={{ height: 20, fontSize: '0.7rem' }} />}
                    </ListItemButton>
                  </ListItem>
                );
              })}
            </List>
          </Box>
        ))}

        {/* Permission Demo Link */}
        <Stack sx={{ px: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
          <ListItemButton
            onClick={() => navigate('/admin/permission-demo')}
            sx={(theme) => ({
              borderRadius: 3,
              bgcolor: alpha(theme.palette.secondary.main, 0.12),
              color: 'secondary.main',
              '&:hover': { bgcolor: alpha(theme.palette.secondary.main, 0.22) }
            })}
          >
            <ListItemIcon sx={{ minWidth: 36, color: 'secondary.main' }}>
              <Settings fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Permission Demo" primaryTypographyProps={{ fontWeight: 600 }} />
          </ListItemButton>
        </Stack>
      </Box>

      {/* User Card in Sidebar */}
      <Stack sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider' }}>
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
            {role?.charAt(0).toUpperCase() || 'A'}
          </Avatar>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography variant="subtitle2" noWrap fontWeight={700}>
              Admin User
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap display="block">
              {role?.toUpperCase()}
            </Typography>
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
                <InputBase placeholder="Search options..." sx={{ fontSize: '0.9rem', width: '100%' }} />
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
                  {role?.charAt(0).toUpperCase() || 'A'}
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
                  Admin Settings
                </Typography>
              </Box>
              <Divider sx={{ my: 1 }} />
              <MenuItem onClick={() => navigate('/admin/profile')} sx={{ borderRadius: 2 }}>
                <ListItemIcon>
                  <Person fontSize="small" />
                </ListItemIcon>
                Profile
              </MenuItem>
              <MenuItem onClick={() => navigate('/admin/settings')} sx={{ borderRadius: 2 }}>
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
