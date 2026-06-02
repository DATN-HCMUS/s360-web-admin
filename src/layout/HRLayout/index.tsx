import { useNavigate } from 'react-router-dom';
import {
  Analytics,
  Business,
  Dashboard,
  Event,
  FactCheck,
  Group,
  PersonSearch,
  RateReview,
  School,
  VideoCall,
  Work
} from '@mui/icons-material';
import { Box } from '@mui/material';
import { useAppSelector } from 'app/store/hooks';
import { useAdminAuth } from 'features/auth';
import { useQuery } from '@tanstack/react-query';
import { jwtDecode } from 'jwt-decode';
import apiClient from 'shared/api/client';
import RoleShell, { type NavGroup } from 'layout/shared/RoleShell';
import { PLATFORM_ROLES } from 'shared/constants/roles';

const navGroups: NavGroup[] = [
  {
    id: 'main',
    title: 'Chính',
    items: [
      { label: 'Dashboard', icon: <Dashboard />, path: '/hr/dashboard', color: '#6366f1' },
      { label: 'Phễu tuyển dụng', icon: <Analytics />, path: '/hr/analytics/funnel', color: '#14b8a6' },
      { label: 'Hiệu suất HR', icon: <Analytics />, path: '/hr/analytics/performance', color: '#0284c7' },
      { label: 'Việc làm', icon: <Work />, path: '/hr/jobs', color: '#0ea5e9' },
      { label: 'Học bổng', icon: <School />, path: '/hr/scholarships', color: '#f59e0b' },
      { label: 'Tìm ứng viên', icon: <PersonSearch />, path: '/hr/sourcing', color: '#6366f1' }
    ]
  },
  {
    id: 'activities',
    title: 'Hoạt động',
    items: [
      { label: 'Sự kiện', icon: <Event />, path: '/hr/events', color: '#ec4899' },
      { label: 'Phỏng vấn', icon: <VideoCall />, path: '/hr/interviews', color: '#8b5cf6' },
      { label: 'Đánh giá', icon: <RateReview />, path: '/hr/reviews', color: '#f97316' }
    ]
  },
  {
    id: 'management',
    title: 'Quản trị',
    items: [
      { label: 'Hồ sơ công ty', icon: <Business />, path: '/hr/company', color: '#22c55e' },
      { label: 'Thành viên', icon: <Group />, path: '/hr/team', color: '#06b6d4' },
      { label: 'Audit Logs', icon: <FactCheck />, path: '/hr/audit-logs', color: '#f97316' }
    ]
  }
];

export default function HRLayout() {
  const navigate = useNavigate();
  const { adminLogout } = useAdminAuth();
  const { role, isAuthenticated, accessToken } = useAppSelector((state) => state.adminAuth);

  const { data: memberContext } = useQuery({
    queryKey: ['hr-member-context'],
    queryFn: async () => {
      const response = await apiClient.get('/admin/hr/members/me-role');
      return response.data?.data as { role: string; status: string };
    },
    enabled: isAuthenticated && role === PLATFORM_ROLES.HR,
    retry: false,
    staleTime: 1000 * 60
  });

  const companyRoleLabel = (() => {
    const r = memberContext?.role;
    if (!r) return 'Unknown';
    if (r === 'owner') return 'Owner';
    if (r === 'admin') return 'Admin HR';
    if (r === 'member') return 'Member HR';
    return r;
  })();

  const currentEmail = (() => {
    if (!accessToken) return 'HR account';
    try {
      const decoded = jwtDecode<{ email?: string }>(accessToken);
      return decoded.email ?? 'HR account';
    } catch {
      return 'HR account';
    }
  })();

  const brandLogo = (
    <Box sx={{ width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <Box component="img" src="/s360.svg" alt="Student360" sx={{ width: 36, height: 36, objectFit: 'contain' }} />
    </Box>
  );

  return (
    <RoleShell
      navGroups={navGroups}
      brandLabel="Student360"
      brandSubtitle="Nhà tuyển dụng"
      brandLogo={brandLogo}
      userDisplayName={currentEmail}
      userSubLabel={companyRoleLabel}
      userAvatarChar={role?.charAt(0).toUpperCase() ?? 'H'}
      onLogout={() => { adminLogout(); navigate('/auth/login'); }}
    />
  );
}
