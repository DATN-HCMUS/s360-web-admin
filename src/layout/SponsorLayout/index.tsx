import { Add, Dashboard, FactCheck, PeopleAlt, School } from '@mui/icons-material';
import { Box } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from 'app/store/hooks';
import { useAdminAuth } from 'features/auth';
import RoleShell, { type NavGroup } from 'layout/shared/RoleShell';

const navGroups: NavGroup[] = [
  {
    id: 'main',
    title: 'Chính',
    items: [
      { label: 'Dashboard', icon: <Dashboard />, path: '/sponsor/dashboard', color: '#2563eb' },
      { label: 'Tạo học bổng', icon: <Add />, path: '/sponsor/create', color: '#16a34a' },
      { label: 'Học bổng của tôi', icon: <School />, path: '/sponsor/scholarships', color: '#f59e0b' }
    ]
  },
  {
    id: 'management',
    title: 'Quản lý',
    items: [
      { label: 'Xét duyệt hồ sơ', icon: <PeopleAlt />, path: '/sponsor/applications', color: '#8b5cf6' },
      { label: 'Chống gian lận', icon: <FactCheck />, path: '/sponsor/fraud-detection', color: '#ef4444' }
    ]
  }
];

export default function SponsorLayout() {
  const navigate = useNavigate();
  const { adminLogout } = useAdminAuth();
  const { role, accessToken } = useAppSelector((state) => state.adminAuth);

  const brandLogo = (
    <Box sx={{ width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <Box component="img" src="/s360.svg" alt="Student360" sx={{ width: 36, height: 36, objectFit: 'contain' }} />
    </Box>
  );

  return (
    <RoleShell
      navGroups={navGroups}
      brandLabel="Student360"
      brandSubtitle="Đối tác học bổng"
      brandLogo={brandLogo}
      accentColor="#2563eb"
      userDisplayName={accessToken ? 'Sponsor account' : 'Sponsor'}
      userSubLabel={role?.toUpperCase() ?? 'SPONSOR'}
      userAvatarChar="S"
      onLogout={() => {
        adminLogout();
        navigate('/auth/login');
      }}
      maxWidth={false}
    />
  );
}
