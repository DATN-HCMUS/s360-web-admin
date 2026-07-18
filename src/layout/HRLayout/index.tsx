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
import { useTranslation } from 'react-i18next';
import apiClient from 'shared/api/client';
import RoleShell, { type NavGroup } from 'layout/shared/RoleShell';
import { PLATFORM_ROLES } from 'shared/constants/roles';

export default function HRLayout() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { adminLogout } = useAdminAuth();
  const { role, isAuthenticated, accessToken } = useAppSelector((state) => state.adminAuth);

  const { data: memberContext } = useQuery({
    queryKey: ['hr-member-context'],
    queryFn: async () => {
      const response = await apiClient.get('/admin/hr/members/me-role');
      return response.data?.data as { role: string; status: string };
    },
    enabled: isAuthenticated && role?.toUpperCase() === PLATFORM_ROLES.HR,
    retry: false,
    staleTime: 1000 * 60
  });

  const companyRoleLabel = (() => {
    const r = memberContext?.role;
    if (!r) return t('layout.hr.unknownRole');
    if (r === 'owner') return t('layout.hr.ownerRole');
    if (r === 'admin' || r === 'admin_hr') return t('layout.hr.adminRole');
    if (r === 'member' || r === 'member_hr') return t('layout.hr.memberRole');
    return r;
  })();

  const currentEmail = (() => {
    if (!accessToken) return t('layout.hr.fallbackAccount');
    try {
      const decoded = jwtDecode<{ email?: string }>(accessToken);
      return decoded.email ?? 'HR account';
    } catch {
      return t('layout.hr.fallbackAccount');
    }
  })();

  const navGroups: NavGroup[] = [
    {
      id: 'main',
      title: t('hr.sidebar.overview'),
      items: [
        { label: t('hr.sidebar.dashboard'), icon: <Dashboard />, path: '/hr/dashboard', color: '#6366f1' },
        { label: t('hr.sidebar.funnel'), icon: <Analytics />, path: '/hr/analytics/funnel', color: '#14b8a6' },
        { label: t('hr.sidebar.hrPerformance'), icon: <Analytics />, path: '/hr/analytics/performance', color: '#0284c7' },
        { label: t('hr.sidebar.jobs'), icon: <Work />, path: '/hr/jobs', color: '#0ea5e9' },
        { label: t('hr.sidebar.scholarships'), icon: <School />, path: '/hr/scholarships', color: '#f59e0b' },
        { label: t('hr.sidebar.sourcing'), icon: <PersonSearch />, path: '/hr/sourcing', color: '#6366f1' }
      ]
    },
    {
      id: 'activities',
      title: t('hr.sidebar.activities'),
      items: [
        // { label: t('hr.sidebar.events'), icon: <Event />, path: '/hr/events', color: '#ec4899' },
        { label: t('hr.sidebar.interviews'), icon: <VideoCall />, path: '/hr/interviews', color: '#8b5cf6' }
        // { label: t('hr.sidebar.reviews'), icon: <RateReview />, path: '/hr/reviews', color: '#f97316' }
      ]
    },
    {
      id: 'management',
      title: t('hr.sidebar.management'),
      items: [
        { label: t('hr.sidebar.companyProfile'), icon: <Business />, path: '/hr/company', color: '#22c55e' },
        { label: t('hr.sidebar.team'), icon: <Group />, path: '/hr/team', color: '#06b6d4' },
        { label: t('layout.hr.auditLogs'), icon: <FactCheck />, path: '/hr/audit-logs', color: '#f97316' }
      ]
    }
  ];

  const brandLogo = (
    <Box sx={{ width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <Box component="img" src="/s360.svg" alt={t('layout.hr.brandLabel')} sx={{ width: 36, height: 36, objectFit: 'contain' }} />
    </Box>
  );

  return (
    <RoleShell
      navGroups={navGroups}
      brandLabel={t('layout.hr.brandLabel')}
      brandSubtitle={t('hr.sidebar.brandSubtitle')}
      brandLogo={brandLogo}
      userDisplayName={currentEmail}
      userSubLabel={companyRoleLabel}
      userAvatarChar={role?.charAt(0).toUpperCase() ?? 'H'}
      onLogout={() => {
        adminLogout();
        navigate('/auth/login');
      }}
    />
  );
}
