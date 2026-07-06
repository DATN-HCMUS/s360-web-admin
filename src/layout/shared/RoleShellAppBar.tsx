/* eslint-disable @typescript-eslint/no-explicit-any */
import { useRef, useEffect } from 'react';
import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Divider,
  IconButton,
  InputBase,
  ListItemIcon,
  Menu,
  MenuItem,
  Stack,
  Toolbar,
  Tooltip,
  Typography
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { Logout, Menu as MenuIcon, Notifications, Search, Settings } from '@mui/icons-material';
import { type AccountNotificationItem } from 'shared/api/notificationApi';
import { useTranslation } from 'react-i18next';
import DarkModeToggle from 'components/DarkModeToggle';
import LanguageToggle from 'components/LanguageToggle';
import RoleShellNotificationMenu from './RoleShellNotificationMenu';

interface RoleShellAppBarProps {
  accentColor?: string;
  userDisplayName?: string;
  userSubLabel?: string;
  userAvatarChar: string;
  showNotifications: boolean;
  notifications: AccountNotificationItem[];
  loadingNotifs: boolean;
  unreadCount: number;
  notifAnchor: null | HTMLElement;
  setNotifAnchor: (el: null | HTMLElement) => void;
  handleNotificationClick: (notification: AccountNotificationItem) => void;
  markingSeenId: string | null;
  userMenuAnchor: null | HTMLElement;
  setUserMenuAnchor: (el: null | HTMLElement) => void;
  onLogout: () => void;
  onOpenMobileMenu: () => void;
}

export default function RoleShellAppBar({
  accentColor,
  userDisplayName,
  userSubLabel,
  userAvatarChar,
  showNotifications,
  notifications,
  loadingNotifs,
  unreadCount,
  notifAnchor,
  setNotifAnchor,
  handleNotificationClick,
  markingSeenId,
  userMenuAnchor,
  setUserMenuAnchor,
  onLogout,
  onOpenMobileMenu
}: RoleShellAppBarProps) {
  const { t } = useTranslation();
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key?.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const isMac = typeof window !== 'undefined' && /Mac|iPad|iPhone|iPod/.test(window.navigator.userAgent);

  return (
    <AppBar
      position="sticky"
      elevation={0}
      color="inherit"
      sx={{ bgcolor: 'transparent', boxShadow: 'none', border: 'none', pt: 2, pb: 1, px: 2 }}
    >
      <Toolbar
        sx={{
          bgcolor: 'background.paper',
          borderRadius: 3.5,
          border: '1px solid',
          borderColor: 'divider',
          minHeight: '64px !important',
          px: { xs: 1.5, sm: 2 }
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ flex: 1, minWidth: 0 }}>
          <IconButton
            color="primary"
            onClick={onOpenMobileMenu}
            sx={(theme) => ({
              display: { lg: 'none' },
              borderRadius: 2,
              '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.18) }
            })}
          >
            <MenuIcon fontSize="small" />
          </IconButton>

          <Box
            component="label"
            onClick={() => searchInputRef.current?.focus()}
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
              '&:focus-within': { borderColor: accentColor ?? 'primary.main' }
            }}
          >
            <Search sx={{ color: 'text.secondary', fontSize: 18, flexShrink: 0 }} />
            <InputBase
              inputRef={searchInputRef}
              placeholder={t('common.searchApp')}
              inputProps={{ 'aria-label': t('common.searchApp') }}
              sx={{ fontSize: '0.875rem', flex: 1, minWidth: 0 }}
            />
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
              {isMac ? '⌘K' : 'Ctrl+K'}
            </Box>
          </Box>
        </Stack>

        {/* Right: theme + language + notifications + user */}
        <Stack direction="row" alignItems="center" spacing={1}>
          <DarkModeToggle />
          <LanguageToggle />

          {showNotifications ? (
            <Tooltip title={t('common.notifications')}>
              <IconButton
                size="small"
                onClick={(e) => setNotifAnchor(e.currentTarget)}
                disabled={loadingNotifs && notifications.length === 0}
                sx={(theme) => ({
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  color: 'primary.main',
                  borderRadius: 2,
                  '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.18) }
                })}
              >
                <Badge badgeContent={unreadCount} color="error" max={99}>
                  <Notifications fontSize="small" />
                </Badge>
              </IconButton>
            </Tooltip>
          ) : null}

          {/* User pill */}
          <Box
            component="button"
            aria-label={t('common.openUserMenu')}
            onClick={(e: any) => setUserMenuAnchor(e.currentTarget)}
            sx={(theme) => ({
              all: 'unset',
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              height: 40,
              pl: 0.5,
              pr: 1.5,
              py: 0.5,
              borderRadius: 24,
              bgcolor: alpha(accentColor ?? theme.palette.primary.main, 0.12),
              cursor: 'pointer',
              transition: 'background-color 150ms',
              '&:hover': { bgcolor: alpha(accentColor ?? theme.palette.primary.main, 0.2) }
            })}
          >
            <Avatar sx={{ width: 32, height: 32, border: '2px solid', borderColor: 'divider', fontSize: '0.85rem' }}>
              {userAvatarChar}
            </Avatar>
            <Settings sx={{ color: 'text.secondary', fontSize: 16 }} />
          </Box>
        </Stack>

        {/* User dropdown */}
        <Menu
          anchorEl={userMenuAnchor}
          open={Boolean(userMenuAnchor)}
          onClose={() => setUserMenuAnchor(null)}
          PaperProps={{ sx: { mt: 1.5, minWidth: 210, borderRadius: 3, p: 0.75 } }}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        >
          <Box sx={{ px: 2, py: 1.25 }}>
            <Typography variant="subtitle2" fontWeight={700} noWrap>
              {userDisplayName ?? t('common.userAccount')}
            </Typography>
            {userSubLabel ? (
              <Typography variant="caption" color="text.secondary">
                {userSubLabel}
              </Typography>
            ) : null}
          </Box>
          <Divider sx={{ my: 0.75 }} />
          <MenuItem onClick={onLogout} dense sx={{ borderRadius: 2, color: 'error.main', fontWeight: 600 }}>
            <ListItemIcon>
              <Logout fontSize="small" color="error" />
            </ListItemIcon>
            {t('nav.logout')}
          </MenuItem>
        </Menu>

        {/* Notification dropdown */}
        {showNotifications ? (
          <RoleShellNotificationMenu
            anchorEl={notifAnchor}
            onClose={() => setNotifAnchor(null)}
            notifications={notifications}
            loadingNotifs={loadingNotifs}
            unreadCount={unreadCount}
            markingSeenId={markingSeenId}
            onNotifClick={handleNotificationClick}
          />
        ) : null}
      </Toolbar>
    </AppBar>
  );
}
