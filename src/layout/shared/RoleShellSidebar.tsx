/* eslint-disable no-unused-vars, @typescript-eslint/no-unused-vars */
import { type ReactNode } from 'react';
import {
  Avatar,
  Box,
  Chip,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  Stack,
  Tooltip,
  Typography
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { Logout } from '@mui/icons-material';
import { useLocation, useNavigate } from 'react-router-dom';
import { type NavGroup } from './RoleShell';
import { useTranslation } from 'react-i18next';

interface RoleShellSidebarProps {
  navGroups: NavGroup[];
  brandLabel: string;
  brandSubtitle?: string;
  brandLogo?: ReactNode;
  accentColor?: string;
  userDisplayName?: string;
  userSubLabel?: string;
  userAvatarChar: string;
  onLogout: () => void;
  sidebarFooterExtra?: ReactNode;
  /** Called after a nav item is clicked (e.g. to close mobile drawer) */
  onItemClick: () => void;
}

export default function RoleShellSidebar({
  navGroups,
  brandLabel,
  brandSubtitle,
  brandLogo,
  accentColor,
  userDisplayName,
  userSubLabel,
  userAvatarChar,
  onLogout,
  sidebarFooterExtra,
  onItemClick
}: RoleShellSidebarProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Brand header */}
      <Box
        sx={{ px: 2.5, pt: 2.5, pb: 2, display: 'flex', alignItems: 'center', gap: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}
      >
        {brandLogo ? (
          brandLogo
        ) : (
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: 2.5,
              bgcolor: accentColor ?? 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'common.white',
              fontWeight: 800,
              fontSize: '1.1rem',
              flexShrink: 0
            }}
          >
            {brandLabel.charAt(0)}
          </Box>
        )}
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h6" fontWeight={800} sx={{ lineHeight: 1.1, letterSpacing: '-0.01em' }} noWrap>
            {brandLabel}
          </Typography>
          {brandSubtitle ? (
            <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block', lineHeight: 1.2, mt: 0.15 }}>
              {brandSubtitle}
            </Typography>
          ) : null}
        </Box>
      </Box>

      {/* Navigation */}
      <Box sx={{ flex: 1, overflowY: 'auto', px: 1.5, py: 2 }}>
        {navGroups.map((group) => (
          <Box key={group.id} sx={{ mb: 2.5 }}>
            <Typography
              variant="overline"
              fontWeight={700}
              color="text.secondary"
              sx={{ px: 1.5, mb: 0.75, display: 'block', fontSize: '0.68rem', letterSpacing: '0.07em' }}
            >
              {group.title}
            </Typography>

            <List disablePadding>
              {group.items.map((item) => {
                const active = isActive(item.path);
                const itemAccent = item.color ?? accentColor ?? undefined;

                return (
                  <ListItem key={item.path} disablePadding sx={{ mb: 0.25 }}>
                    <ListItemButton
                      selected={active}
                      onClick={() => {
                        navigate(item.path);
                        onItemClick();
                      }}
                      sx={(theme) => ({
                        borderRadius: 2.5,
                        py: 1,
                        px: 1.5,
                        position: 'relative',
                        overflow: 'hidden',
                        ...(active && {
                          '&::before': {
                            content: '""',
                            position: 'absolute',
                            left: 0,
                            top: '20%',
                            bottom: '20%',
                            width: 3,
                            borderRadius: '0 2px 2px 0',
                            bgcolor: itemAccent ?? theme.palette.primary.main
                          }
                        }),
                        bgcolor: active ? alpha(itemAccent ?? theme.palette.primary.main, 0.1) : 'transparent',
                        '&:hover': { bgcolor: active ? alpha(itemAccent ?? theme.palette.primary.main, 0.14) : 'action.hover' }
                      })}
                    >
                      <ListItemIcon
                        sx={{
                          minWidth: 34,
                          color: active ? (accentColor ?? 'primary.main') : 'text.secondary',
                          '& svg': { fontSize: '1.2rem' }
                        }}
                      >
                        {item.icon}
                      </ListItemIcon>
                      <ListItemText
                        primary={item.label}
                        primaryTypographyProps={{
                          variant: 'body2',
                          fontWeight: active ? 700 : 500,
                          color: active ? (itemAccent ?? 'primary.main') : 'text.primary',
                          noWrap: true
                        }}
                      />
                      {item.badge != null && item.badge > 0 ? (
                        <Chip label={item.badge} size="small" color="error" sx={{ height: 18, fontSize: '0.68rem', fontWeight: 700 }} />
                      ) : null}
                    </ListItemButton>
                  </ListItem>
                );
              })}
            </List>
          </Box>
        ))}

        {sidebarFooterExtra ? <Box sx={{ pt: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>{sidebarFooterExtra}</Box> : null}
      </Box>

      {/* User card */}
      <Box sx={{ p: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
        <Paper variant="outlined" sx={{ p: 1.5, display: 'flex', alignItems: 'center', gap: 1.5, borderRadius: 3, boxShadow: 'none' }}>
          <Avatar sx={{ width: 36, height: 36, border: '2px solid', borderColor: 'divider', fontSize: '0.9rem' }}>{userAvatarChar}</Avatar>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            {userDisplayName ? (
              <Typography variant="subtitle2" fontWeight={700} noWrap sx={{ fontSize: '0.8rem' }}>
                {userDisplayName}
              </Typography>
            ) : null}
            {userSubLabel ? (
              <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block', lineHeight: 1.3 }}>
                {userSubLabel}
              </Typography>
            ) : null}
          </Box>
          <Tooltip title={t('common.logout')}>
            <IconButton size="small" onClick={onLogout} sx={{ color: 'text.secondary', '&:hover': { color: 'error.main' } }}>
              <Logout fontSize="small" />
            </IconButton>
          </Tooltip>
        </Paper>
      </Box>
    </Box>
  );
}
