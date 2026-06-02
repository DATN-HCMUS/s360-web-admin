import { useNavigate } from 'react-router-dom';
import { Article, CheckCircle, Comment, Dashboard, Flag, Gavel, History, Shield, WorkOutline } from '@mui/icons-material';
import { Box } from '@mui/material';
import { useAppSelector } from 'app/store/hooks';
import { useAdminAuth } from 'features/auth';
import RoleShell, { type NavGroup } from 'layout/shared/RoleShell';

const navGroups: NavGroup[] = [
  {
    id: 'start',
    title: 'Start',
    items: [
      { label: 'Dashboard', icon: <Dashboard />, path: '/mod/dashboard' }
    ]
  },
  {
    id: 'queues',
    title: 'Queues',
    items: [
      { label: 'Job Queue', icon: <WorkOutline />, path: '/mod/jobs' },
      { label: 'Appeals Queue', icon: <CheckCircle />, path: '/mod/appeals' },
      { label: 'Post Queue', icon: <Article />, path: '/mod/posts', badge: 24 },
      { label: 'Comment Queue', icon: <Comment />, path: '/mod/comments', badge: 12 },
      { label: 'Reports', icon: <Flag />, path: '/mod/reports', badge: 8 }
    ]
  },
  {
    id: 'tools',
    title: 'Tools',
    items: [
      { label: 'Action Logs', icon: <Gavel />, path: '/mod/logs' },
      { label: 'History', icon: <History />, path: '/mod/history' }
    ]
  }
];

export default function ModLayout() {
  const navigate = useNavigate();
  const { adminLogout } = useAdminAuth();
  const { role } = useAppSelector((state) => state.adminAuth);

  const brandLogo = (
    <Box
      sx={{
        width: 38, height: 38, borderRadius: 2.5,
        bgcolor: 'success.main', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        color: 'common.white', flexShrink: 0
      }}
    >
      <Shield sx={{ fontSize: '1.3rem' }} />
    </Box>
  );

  return (
    <RoleShell
      navGroups={navGroups}
      brandLabel="Mod Hub"
      brandSubtitle="Content Safety"
      brandLogo={brandLogo}
      accentColor="#22c55e"
      userDisplayName="Moderator"
      userSubLabel={role?.toUpperCase()}
      userAvatarChar={role?.charAt(0).toUpperCase() ?? 'M'}
      onLogout={() => { adminLogout(); navigate('/auth/login'); }}
      showNotifications={false}
    />
  );
}
