import { useNavigate } from 'react-router-dom';
import { BarChart, Dashboard, FolderOpen, Group } from '@mui/icons-material';
import { jwtDecode } from 'jwt-decode';
import { useAppSelector } from 'app/store/hooks';
import { useAdminAuth } from 'features/auth';
import RoleShell, { type NavGroup } from 'layout/shared/RoleShell';
import { useTranslation } from 'react-i18next';

export default function ManagerLayout() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { adminLogout } = useAdminAuth();
  const { role, accessToken } = useAppSelector((state) => state.adminAuth);

  const currentDisplayName = (() => {
    if (!accessToken) return t('layout.manager.userDisplayName');
    try {
      const decoded = jwtDecode<{ full_name?: string; name?: string; email?: string }>(accessToken);
      return decoded.full_name ?? decoded.name ?? decoded.email ?? t('layout.manager.userDisplayName');
    } catch {
      return t('layout.manager.userDisplayName');
    }
  })();

  const navGroups: NavGroup[] = [
    {
      id: 'main',
      title: t('layout.manager.navigation'),
      items: [
        { label: t('layout.manager.dashboard'), icon: <Dashboard />, path: '/manager/dashboard', color: '#667eea' },
        { label: t('layout.manager.teamManagement'), icon: <Group />, path: '/manager/team', color: '#f093fb' },
        { label: t('layout.manager.projects'), icon: <FolderOpen />, path: '/manager/content', color: '#4facfe' },
        { label: t('layout.manager.analytics'), icon: <BarChart />, path: '/manager/analytics', color: '#43e97b' }
      ]
    }
  ];

  return (
    <RoleShell
      navGroups={navGroups}
      brandLabel={t('layout.manager.brandLabel')}
      brandSubtitle={t('layout.manager.brandSubtitle')}
      accentColor="#667eea"
      userDisplayName={currentDisplayName}
      userSubLabel={role?.toUpperCase()}
      userAvatarChar="M"
      onLogout={() => {
        adminLogout();
        navigate('/auth/login');
      }}
      showNotifications={false}
    />
  );
}
