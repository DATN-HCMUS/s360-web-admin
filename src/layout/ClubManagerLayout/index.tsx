/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Chip,
  Container,
  Drawer,
  IconButton,
  InputBase,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Paper,
  Stack,
  Toolbar,
  Tooltip,
  Typography
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import {
  AssignmentTurnedIn,
  EmojiEvents,
  Groups,
  Logout,
  Menu as MenuIcon,
  Newspaper,
  Notifications,
  Person,
  Search,
  Settings
} from '@mui/icons-material';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { jwtDecode } from 'jwt-decode';
import { useAppSelector } from 'app/store/hooks';
import { useAdminAuth } from 'features/auth';
import DarkModeToggle from 'components/DarkModeToggle';
import LanguageToggle from 'components/LanguageToggle';

const DRAWER_WIDTH = 280;

export default function ClubManagerLayout() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { adminLogout } = useAdminAuth();
  const { role, accessToken } = useAppSelector((state) => state.adminAuth);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const userDisplayName = useMemo(() => {
    if (!accessToken) return null;
    try {
      const decoded = jwtDecode<{ full_name?: string; name?: string; email?: string }>(accessToken);
      return decoded.full_name ?? decoded.name ?? decoded.email ?? null;
    } catch {
      return null;
    }
  }, [accessToken]);
  const [mobileOpen, setMobileOpen] = useState(false);

  const menuGroups = [
    {
      id: 'clubs',
      title: t('layout.clubManager.groups.clubs'),
      items: [
        { title: t('layout.clubManager.nav.myClubs'), icon: <Groups />, path: '/club-manager/clubs' },
        { title: t('layout.clubManager.nav.myRequests'), icon: <AssignmentTurnedIn />, path: '/club-manager/my-requests' }
      ]
    },
    {
      id: 'content',
      title: t('layout.clubManager.groups.content'),
      items: [
        { title: t('layout.clubManager.nav.posts'), icon: <Newspaper />, path: '/club-manager/posts' },
        { title: t('layout.clubManager.nav.competitions'), icon: <EmojiEvents />, path: '/club-manager/competitions' }
      ]
    }
  ];

  const isPathActive = (path: string) => location.pathname === path || location.pathname.startsWith(`${path}/`);

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <Box sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: 3,
            bgcolor: 'secondary.main',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'common.white',
            fontWeight: 'bold',
            fontSize: '1.1rem'
          }}
        >
          CL
        </Box>
        <Box>
          <Typography variant="h6" fontWeight={700} sx={{ lineHeight: 1.2 }}>
            {t('layout.clubManager.brandLabel')}
          </Typography>
          <Typography variant="caption" color="text.secondary" fontWeight={500}>
            {t('layout.clubManager.brandSubtitle')}
          </Typography>
        </Box>
      </Box>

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
                const isSelected = isPathActive(item.path);
                return (
                  <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
                    <ListItemButton
                      selected={isSelected}
                      onClick={() => navigate(item.path)}
                      sx={{
                        borderRadius: 3,
                        py: 1.25,
                        '&.Mui-selected': {
                          bgcolor: (theme: any) => alpha(theme.palette.secondary.main, 0.12),
                          color: 'secondary.main',
                          '& .MuiListItemIcon-root': { color: 'secondary.main' }
                        }
                      }}
                    >
                      <ListItemIcon
                        sx={{
                          minWidth: 36,
                          color: isSelected ? 'secondary.main' : 'text.secondary',
                          '& svg': { fontSize: '1.3rem' }
                        }}
                      >
                        {item.icon}
                      </ListItemIcon>
                      <ListItemText
                        primary={item.title}
                        primaryTypographyProps={{ variant: 'body2', fontWeight: isSelected ? 600 : 500 }}
                      />
                    </ListItemButton>
                  </ListItem>
                );
              })}
            </List>
          </Box>
        ))}
      </Box>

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
          <Avatar sx={{ width: 40, height: 40, bgcolor: 'secondary.light', color: 'secondary.dark' }}>
            {(userDisplayName ?? role)?.charAt(0).toUpperCase() || 'M'}
          </Avatar>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography variant="subtitle2" noWrap fontWeight={700}>
              {userDisplayName ?? t('layout.clubManager.userRole')}
            </Typography>
            <Chip
              label={t('layout.clubManager.userRoleChip')}
              size="small"
              color="secondary"
              variant="outlined"
              sx={{ height: 20, fontSize: '0.65rem', mt: 0.25 }}
            />
          </Box>
          <IconButton size="small" onClick={() => adminLogout()}>
            <Logout fontSize="small" />
          </IconButton>
        </Paper>
      </Stack>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', lg: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: DRAWER_WIDTH, border: 'none' }
        }}
      >
        {drawer}
      </Drawer>

      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', lg: 'block' },
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: DRAWER_WIDTH, border: 'none', bgcolor: 'transparent' }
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
            border: 'none'
          }}
        >
          {drawer}
        </Paper>
      </Drawer>

      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', width: { lg: `calc(100% - ${DRAWER_WIDTH}px)` } }}>
        <AppBar
          position="sticky"
          elevation={0}
          color="inherit"
          sx={{ backgroundColor: 'transparent', boxShadow: 'none', pt: 2, pb: 1, px: 2 }}
        >
          <Toolbar
            sx={{
              bgcolor: 'background.paper',
              borderRadius: 4,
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
                onClick={() => setMobileOpen(true)}
                sx={(theme) => ({
                  lg: 'none',
                  color: 'secondary.main',
                  bgcolor: alpha(theme.palette.secondary.main, 0.12),
                  borderRadius: 2
                })}
              >
                <MenuIcon />
              </IconButton>
              <Box
                component="label"
                sx={{
                  display: { xs: 'none', sm: 'flex' },
                  alignItems: 'center',
                  gap: 1,
                  px: 1.75,
                  py: 0.75,
                  borderRadius: 2.5,
                  bgcolor: 'action.hover',
                  border: '1px solid',
                  borderColor: 'divider',
                  cursor: 'text',
                  width: { sm: 220, md: 280 },
                  transition: 'border-color 150ms',
                  '&:focus-within': { borderColor: 'secondary.main' }
                }}
              >
                <Search sx={{ color: 'text.secondary', fontSize: 18, flexShrink: 0 }} />
                <InputBase placeholder={t('layout.clubManager.searchPlaceholder')} sx={{ fontSize: '0.875rem', flex: 1, minWidth: 0 }} />
                <Box
                  sx={{
                    flexShrink: 0,
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 1,
                    px: 0.75,
                    py: 0.1,
                    bgcolor: 'background.paper',
                    color: 'text.secondary',
                    fontSize: '0.68rem',
                    fontWeight: 700
                  }}
                >
                  ⌘K
                </Box>
              </Box>
            </Stack>

            <Stack direction="row" alignItems="center" spacing={1}>
              <DarkModeToggle />
              <LanguageToggle />
              <Tooltip title={t('common.notifications')}>
                <IconButton
                  size="small"
                  sx={(theme) => ({
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    color: 'primary.main',
                    borderRadius: 2,
                    '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.18) }
                  })}
                >
                  <Badge color="error" max={99}>
                    <Notifications fontSize="small" />
                  </Badge>
                </IconButton>
              </Tooltip>
              <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ p: 0.5 }}>
                <Avatar sx={{ width: 36, height: 36, bgcolor: 'secondary.main' }}>{role?.charAt(0).toUpperCase() || 'M'}</Avatar>
              </IconButton>
            </Stack>

            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
              <MenuItem onClick={() => setAnchorEl(null)}>
                <ListItemIcon>
                  <Person fontSize="small" />
                </ListItemIcon>
                {t('layout.clubManager.menu.profile')}
              </MenuItem>
              <MenuItem onClick={() => setAnchorEl(null)}>
                <ListItemIcon>
                  <Settings fontSize="small" />
                </ListItemIcon>
                {t('layout.clubManager.menu.settings')}
              </MenuItem>
              <MenuItem
                onClick={() => {
                  setAnchorEl(null);
                  adminLogout();
                  navigate('/auth/login');
                }}
                sx={{ color: 'error.main' }}
              >
                <ListItemIcon>
                  <Logout fontSize="small" color="error" />
                </ListItemIcon>
                {t('layout.clubManager.menu.logout')}
              </MenuItem>
            </Menu>
          </Toolbar>
        </AppBar>

        <Container maxWidth="xl" sx={{ flex: 1, py: 3, px: { xs: 2, sm: 3 } }}>
          <Outlet />
        </Container>
      </Box>
    </Box>
  );
}
