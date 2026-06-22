/**
 * RoleShell � single shared layout chrome for every role (Admin / HR / Manager / Mod).
 *
 * Architecture goal: replace 4 nearly-identical layout files with one system.
 * Each layout simply passes its nav config and brand tokens here.
 */
import { type ReactNode, useState } from 'react';
import { Box, Container, Drawer } from '@mui/material';
import { Outlet } from 'react-router-dom';
import { useRoleShellNotifications } from './hooks/useRoleShellNotifications';
import RoleShellSidebar from './RoleShellSidebar';
import RoleShellAppBar from './RoleShellAppBar';

// --- Types --------------------------------------------------------------------

export interface NavItem {
  label: string;
  icon: ReactNode;
  path: string;
  /** Badge count shown in sidebar */
  badge?: number;
  /** Per-item accent color; falls back to role accentColor */
  color?: string;
}

export interface NavGroup {
  id: string;
  title: string;
  items: NavItem[];
}

export interface RoleShellProps {
  /** Navigation tree */
  navGroups: NavGroup[];
  /** Brand word mark in sidebar header */
  brandLabel: string;
  brandSubtitle?: string;
  /** Custom icon/logo shown in sidebar header � should be a ReactNode */
  brandLogo?: ReactNode;
  /** Role-level accent color; used for active states */
  accentColor?: string;
  /** Text shown in sidebar user card */
  userDisplayName?: string;
  /** Subtitle under the user name (role label etc.) */
  userSubLabel?: string;
  /** Single character shown in Avatar when no src */
  userAvatarChar?: string;
  /** Callback for logout action */
  onLogout: () => void;
  /** Extra JSX rendered above the user card (e.g. permission demo link) */
  sidebarFooterExtra?: ReactNode;
  /** Content area max-width (passed to Container) */
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | false;
  /** Whether to render the notifications bell (default true) */
  showNotifications?: boolean;
  /** Whether to poll for live notifications (default true) */
  enableNotificationPolling?: boolean;
}

// --- Constants ----------------------------------------------------------------

const DRAWER_WIDTH = 264;

// --- RoleShell ----------------------------------------------------------------

export default function RoleShell({
  navGroups,
  brandLabel,
  brandSubtitle,
  brandLogo,
  accentColor,
  userDisplayName,
  userSubLabel,
  userAvatarChar = '?',
  onLogout,
  sidebarFooterExtra,
  maxWidth = 'xl',
  showNotifications = true,
  enableNotificationPolling = true
}: RoleShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuAnchor, setUserMenuAnchor] = useState<null | HTMLElement>(null);

  const { notifications, loadingNotifs, unreadCount, markingSeenId, notifAnchor, setNotifAnchor, handleNotificationClick } =
    useRoleShellNotifications({ showNotifications, enableNotificationPolling });

  const sidebarProps = {
    navGroups,
    brandLabel,
    brandSubtitle,
    brandLogo,
    accentColor,
    userDisplayName,
    userSubLabel,
    userAvatarChar,
    onLogout,
    sidebarFooterExtra
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Mobile drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', lg: 'none' },
          '& .MuiDrawer-paper': { width: DRAWER_WIDTH, border: 'none', bgcolor: 'background.paper' }
        }}
      >
        <RoleShellSidebar {...sidebarProps} onItemClick={() => setMobileOpen(false)} />
      </Drawer>

      {/* Desktop floating sidebar */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', lg: 'block' },
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': { width: DRAWER_WIDTH, border: 'none', bgcolor: 'transparent', boxShadow: 'none', overflow: 'visible' }
        }}
        open
      >
        <Box
          sx={(theme) => ({
            position: 'sticky',
            top: 0,
            height: '100vh',
            m: '12px 0 12px 12px',
            width: DRAWER_WIDTH - 12,
            borderRadius: 3,
            overflow: 'hidden',
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: theme.shadows[1]
          })}
        >
          <RoleShellSidebar {...sidebarProps} onItemClick={() => undefined} />
        </Box>
      </Drawer>

      {/* Main area */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', width: { lg: `calc(100% - ${DRAWER_WIDTH}px)` }, minWidth: 0 }}>
        <RoleShellAppBar
          accentColor={accentColor}
          userDisplayName={userDisplayName}
          userSubLabel={userSubLabel}
          userAvatarChar={userAvatarChar}
          showNotifications={showNotifications}
          notifications={notifications}
          loadingNotifs={loadingNotifs}
          unreadCount={unreadCount}
          notifAnchor={notifAnchor}
          setNotifAnchor={setNotifAnchor}
          handleNotificationClick={handleNotificationClick}
          markingSeenId={markingSeenId}
          userMenuAnchor={userMenuAnchor}
          setUserMenuAnchor={setUserMenuAnchor}
          onLogout={onLogout}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />

        <Container maxWidth={maxWidth} sx={{ flex: 1, py: { xs: 2, md: 3 }, px: { xs: 2, sm: 3 } }}>
          <Outlet />
        </Container>
      </Box>
    </Box>
  );
}
