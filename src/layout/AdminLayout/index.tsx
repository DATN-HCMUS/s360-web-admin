import { useNavigate, useLocation } from 'react-router-dom';
import {
  Assessment,
  Assignment,
  Business,
  Chat,
  Dashboard,
  Description,
  Folder,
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
  WorkOutline
} from '@mui/icons-material';
import { ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useAppSelector } from 'app/store/hooks';
import { useAdminAuth } from 'features/auth';
import RoleShell, { type NavGroup } from 'layout/shared/RoleShell';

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
      { label: 'Scholarships', icon: <School />, path: '/admin/scholarships' },
      { label: 'Partners', icon: <Business />, path: '/admin/partners' },
      { label: 'Job Moderation', icon: <WorkOutline />, path: '/admin/moderation/jobs' },
      { label: 'Skills', icon: <Hub />, path: '/admin/skills' },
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
      <ListItemText primary="Permission Demo" primaryTypographyProps={{ variant: 'body2', fontWeight: 600, color: 'secondary.main' }} />
    </ListItemButton>
  );
}

export default function AdminLayout() {
  const navigate = useNavigate();
  const { adminLogout } = useAdminAuth();
  const { role } = useAppSelector((state) => state.adminAuth);

  return (
    <RoleShell
      navGroups={navGroups}
      brandLabel="Student360"
      brandSubtitle="Admin Portal"
      userDisplayName="Admin User"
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
