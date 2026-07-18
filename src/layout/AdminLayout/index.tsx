import { useNavigate } from 'react-router-dom';
import {
  Business,
  Dashboard,
  Groups,
  Hub,
  Chat as ChatIcon,
  ManageSearch,
  Person,
  School,
  Tune,
  WorkOutline,
  AccountTree,
  HowToReg
} from '@mui/icons-material';
import { Box } from '@mui/material';
import { jwtDecode } from 'jwt-decode';
import { useAppSelector } from 'app/store/hooks';
import { useAdminAuth } from 'features/auth';
import RoleShell, { type NavGroup } from 'layout/shared/RoleShell';
import { useTranslation } from 'react-i18next';

export default function AdminLayout() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { adminLogout } = useAdminAuth();
  const { role, accessToken } = useAppSelector((state) => state.adminAuth);

  const currentDisplayName = (() => {
    if (!accessToken) return t('layout.admin.userDisplayName');
    try {
      const decoded = jwtDecode<{ full_name?: string; name?: string; email?: string }>(accessToken);
      return decoded.full_name ?? decoded.name ?? decoded.email ?? t('layout.admin.userDisplayName');
    } catch {
      return t('layout.admin.userDisplayName');
    }
  })();

  const navGroups: NavGroup[] = [
    {
      id: 'dashboard',
      title: t('layout.admin.dashboard'),
      items: [
        { label: t('layout.admin.overview'), icon: <Dashboard />, path: '/admin/dashboard' }
      ]
    },
    {
      id: 'club-system',
      title: t('layout.admin.clubSystem'),
      items: [
        { label: t('layout.admin.allClubs'), icon: <Groups />, path: '/admin/system/clubs' },
        { label: t('layout.admin.clubApprovals'), icon: <HowToReg />, path: '/admin/system/club-approvals' },
        { label: t('layout.admin.organizations'), icon: <AccountTree />, path: '/admin/system/organizations' }
      ]
    },
    {
      id: 'management',
      title: t('layout.admin.management'),
      items: [
        { label: t('layout.admin.companyReviews'), icon: <Business />, path: '/admin/companies/review' },
        { label: t('layout.admin.provisionAccounts'), icon: <Person />, path: '/admin/companies/provision' },
        { label: t('layout.admin.jobModeration'), icon: <WorkOutline />, path: '/admin/moderation/jobs' },
        { label: t('layout.admin.schools', 'Trường học'), icon: <School />, path: '/admin/schools' },
        { label: t('layout.admin.skills'), icon: <Hub />, path: '/admin/skills' },
        { label: t('layout.admin.masterData'), icon: <Tune />, path: '/admin/master-data/job-industries' },
        { label: t('layout.admin.auditLogs'), icon: <ManageSearch />, path: '/admin/audit-logs' },
        { label: t('layout.admin.chatReports'), icon: <ChatIcon />, path: '/admin/chat-reports' }
      ]
    }
  ];

  const brandLogo = (
    <Box sx={{ width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <Box component="img" src="/s360.svg" alt={t('layout.admin.brandLabel')} sx={{ width: 36, height: 36, objectFit: 'contain' }} />
    </Box>
  );

  return (
    <RoleShell
      navGroups={navGroups}
      brandLabel={t('layout.admin.brandLabel')}
      brandSubtitle={t('auth.adminPortal')}
      brandLogo={brandLogo}
      userDisplayName={currentDisplayName}
      userSubLabel={role?.toUpperCase()}
      userAvatarChar={role?.charAt(0).toUpperCase() ?? 'A'}
      onLogout={() => {
        adminLogout();
        navigate('/auth/login');
      }}
    />
  );
}
