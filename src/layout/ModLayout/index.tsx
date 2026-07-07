import { useNavigate } from 'react-router-dom';
import { Article, CheckCircle, Comment, Dashboard, Flag, Gavel, History, Shield, WorkOutline } from '@mui/icons-material';
import { Box } from '@mui/material';
import { jwtDecode } from 'jwt-decode';
import { useAppSelector } from 'app/store/hooks';
import { useAdminAuth } from 'features/auth';
import RoleShell, { type NavGroup } from 'layout/shared/RoleShell';
import { useTranslation } from 'react-i18next';

export default function ModLayout() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { adminLogout } = useAdminAuth();
  const { role, accessToken } = useAppSelector((state) => state.adminAuth);

  const currentDisplayName = (() => {
    if (!accessToken) return t('layout.mod.userDisplayName');
    try {
      const decoded = jwtDecode<{ full_name?: string; name?: string; email?: string }>(accessToken);
      return decoded.full_name ?? decoded.name ?? decoded.email ?? t('layout.mod.userDisplayName');
    } catch {
      return t('layout.mod.userDisplayName');
    }
  })();

  const navGroups: NavGroup[] = [
    {
      id: 'start',
      title: t('layout.mod.start'),
      items: [{ label: t('layout.mod.dashboard'), icon: <Dashboard />, path: '/mod/dashboard' }]
    },
    {
      id: 'queues',
      title: t('layout.mod.queues'),
      items: [
        { label: t('layout.mod.jobQueue'), icon: <WorkOutline />, path: '/mod/jobs' },
        { label: t('layout.mod.appealsQueue'), icon: <CheckCircle />, path: '/mod/appeals' },
        { label: t('layout.mod.postQueue'), icon: <Article />, path: '/mod/posts', badge: 24 },
        { label: t('layout.mod.commentQueue'), icon: <Comment />, path: '/mod/comments', badge: 12 },
        { label: t('layout.mod.reports'), icon: <Flag />, path: '/mod/reports', badge: 8 }
      ]
    },
    {
      id: 'tools',
      title: t('layout.mod.tools'),
      items: [
        { label: t('layout.mod.actionLogs'), icon: <Gavel />, path: '/mod/logs' },
        { label: t('layout.mod.history'), icon: <History />, path: '/mod/history' }
      ]
    }
  ];

  const brandLogo = (
    <Box
      sx={{
        width: 38,
        height: 38,
        borderRadius: 2.5,
        bgcolor: 'success.main',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'common.white',
        flexShrink: 0
      }}
    >
      <Shield sx={{ fontSize: '1.3rem' }} />
    </Box>
  );

  return (
    <RoleShell
      navGroups={navGroups}
      brandLabel={t('layout.mod.brandLabel')}
      brandSubtitle={t('layout.mod.brandSubtitle')}
      brandLogo={brandLogo}
      accentColor="#22c55e"
      userDisplayName={currentDisplayName}
      userSubLabel={role?.toUpperCase()}
      userAvatarChar={role?.charAt(0).toUpperCase() ?? 'M'}
      onLogout={() => {
        adminLogout();
        navigate('/auth/login');
      }}
      showNotifications={false}
    />
  );
}
