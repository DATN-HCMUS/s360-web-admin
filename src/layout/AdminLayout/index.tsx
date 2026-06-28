/* eslint-disable no-unused-vars, @typescript-eslint/no-unused-vars */
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Assessment,
  Assignment,
  Business,
  Chat,
  Dashboard,
  Description,
  Folder,
  Groups,
  Hub,
  LocalOffer,
  Mail,
  ManageSearch,
  People,
  Person,
  School,
  Settings,
  ShoppingCart,
  Tune,
  WorkOutline,
  AccountTree,
  HowToReg
} from '@mui/icons-material';
import { ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { jwtDecode } from 'jwt-decode';
import { useAppSelector } from 'app/store/hooks';
import { useAdminAuth } from 'features/auth';
import RoleShell, { type NavGroup } from 'layout/shared/RoleShell';
import { useTranslation } from 'react-i18next';

const navGroups: NavGroup[] = [
  {
    id: 'dashboard',
    title: 'Dashboard',
    items: [
      { label: 'Overview', icon: <Dashboard />, path: '/admin/dashboard' },
      { label: 'Analytics', icon: <Assessment />, path: '/admin/analytics' }
    ]
  },
  {
    id: 'management',
    title: 'Management',
    items: [
      { label: 'Users', icon: <People />, path: '/admin/users' },
      { label: 'Company Reviews', icon: <Business />, path: '/admin/companies/review' },
      { label: 'Provision Accounts', icon: <Person />, path: '/admin/companies/provision' },
      { label: 'Job Moderation', icon: <WorkOutline />, path: '/admin/moderation/jobs' },
      { label: 'Skills', icon: <Hub />, path: '/admin/skills' },
      { label: 'Schools', icon: <School />, path: '/admin/schools' },
      { label: 'Master Data', icon: <Tune />, path: '/admin/master-data/job-industries' },
      { label: 'Audit Logs', icon: <ManageSearch />, path: '/admin/audit-logs' },
      { label: 'Products', icon: <LocalOffer />, path: '/admin/products' },
      { label: 'Orders', icon: <ShoppingCart />, path: '/admin/orders' }
    ]
  },
  {
    id: 'apps',
    title: 'Apps',
    items: [
      { label: 'Mail', icon: <Mail />, path: '/admin/mail', badge: 2 },
      { label: 'Chat', icon: <Chat />, path: '/admin/chat' },
      { label: 'Tasks', icon: <Assignment />, path: '/admin/tasks' }
    ]
  },
  {
    id: 'other',
    title: 'Other',
    items: [
      { label: 'Files', icon: <Folder />, path: '/admin/files' },
      { label: 'Reports', icon: <Description />, path: '/admin/reports' }
    ]
  }
];

function PermissionDemoLink() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const isActive = location.pathname === '/admin/permission-demo';
  return (
    <ListItemButton
      selected={isActive}
      onClick={() => navigate('/admin/permission-demo')}
      sx={(theme) => ({
        borderRadius: 2.5,
        py: 1,
        px: 1.5,
        bgcolor: alpha(theme.palette.secondary.main, 0.1),
        color: 'secondary.main',
        '&:hover': { bgcolor: alpha(theme.palette.secondary.main, 0.18) }
      })}
    >
      <ListItemIcon sx={{ minWidth: 34, color: 'secondary.main', '& svg': { fontSize: '1.2rem' } }}>
        <Settings fontSize="small" />
      </ListItemIcon>
      <ListItemText
        primary={t('layout.admin.permissionDemo')}
        primaryTypographyProps={{ variant: 'body2', fontWeight: 600, color: 'secondary.main' }}
      />
    </ListItemButton>
  );
}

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
        { label: t('layout.admin.overview'), icon: <Dashboard />, path: '/admin/dashboard' },
        { label: t('layout.admin.analytics'), icon: <Assessment />, path: '/admin/analytics' }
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
        { label: t('layout.admin.users'), icon: <People />, path: '/admin/users' },
        { label: t('layout.admin.companyReviews'), icon: <Business />, path: '/admin/companies/review' },
        { label: t('layout.admin.provisionAccounts'), icon: <Person />, path: '/admin/companies/provision' },
        { label: t('layout.admin.jobModeration'), icon: <WorkOutline />, path: '/admin/moderation/jobs' },
        { label: t('layout.admin.skills'), icon: <Hub />, path: '/admin/skills' },
        { label: t('layout.admin.masterData'), icon: <Tune />, path: '/admin/master-data/job-industries' },
        { label: t('layout.admin.auditLogs'), icon: <ManageSearch />, path: '/admin/audit-logs' },
        { label: t('layout.admin.products'), icon: <LocalOffer />, path: '/admin/products' },
        { label: t('layout.admin.orders'), icon: <ShoppingCart />, path: '/admin/orders' }
      ]
    },
    {
      id: 'apps',
      title: t('layout.admin.apps'),
      items: [
        { label: t('layout.admin.mail'), icon: <Mail />, path: '/admin/mail', badge: 2 },
        { label: t('layout.admin.chat'), icon: <Chat />, path: '/admin/chat' },
        { label: t('layout.admin.tasks'), icon: <Assignment />, path: '/admin/tasks' }
      ]
    },
    {
      id: 'other',
      title: t('layout.admin.other'),
      items: [
        { label: t('layout.admin.files'), icon: <Folder />, path: '/admin/files' },
        { label: t('layout.admin.reports'), icon: <Description />, path: '/admin/reports' }
      ]
    }
  ];

  return (
    <RoleShell
      navGroups={navGroups}
      brandLabel={t('layout.admin.brandLabel')}
      brandSubtitle={t('auth.adminPortal')}
      userDisplayName={currentDisplayName}
      userSubLabel={role?.toUpperCase()}
      userAvatarChar={role?.charAt(0).toUpperCase() ?? 'A'}
      onLogout={() => {
        adminLogout();
        navigate('/auth/login');
      }}
      sidebarFooterExtra={<PermissionDemoLink />}
    />
  );
}
