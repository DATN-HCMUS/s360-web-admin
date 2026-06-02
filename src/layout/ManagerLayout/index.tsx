import { useNavigate } from 'react-router-dom';
import { BarChart, Dashboard, FolderOpen, Group } from '@mui/icons-material';
import { useAppSelector } from 'app/store/hooks';
import { useAdminAuth } from 'features/auth';
import RoleShell, { type NavGroup } from 'layout/shared/RoleShell';

const navGroups: NavGroup[] = [
  {
    id: 'main',
    title: 'Navigation',
    items: [
      { label: 'Dashboard', icon: <Dashboard />, path: '/manager/dashboard', color: '#667eea' },
      { label: 'Team Management', icon: <Group />, path: '/manager/team', color: '#f093fb' },
      { label: 'Projects', icon: <FolderOpen />, path: '/manager/content', color: '#4facfe' },
      { label: 'Analytics', icon: <BarChart />, path: '/manager/analytics', color: '#43e97b' }
    ]
  }
];

export default function ManagerLayout() {
  const navigate = useNavigate();
  const { adminLogout } = useAdminAuth();
  const { role } = useAppSelector((state) => state.adminAuth);

  return (
    <RoleShell
      navGroups={navGroups}
      brandLabel="Manager"
      brandSubtitle="Team Portal"
      accentColor="#667eea"
      userDisplayName="Manager"
      userSubLabel={role?.toUpperCase()}
      userAvatarChar="M"
      onLogout={() => { adminLogout(); navigate('/auth/login'); }}
      showNotifications={false}
    />
  );
}
