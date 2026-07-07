import type { RoleConfig, UserRole } from '../types';

export const ROLE_CONFIGS: Record<UserRole, RoleConfig> = {
  admin: {
    role: 'admin',
    displayName: 'Administrator',
    routePrefix: '/admin',
    defaultPermissions: [
      'users.manage',
      'posts.manage',
      'comments.manage',
      'reports.manage',
      'settings.manage',
      'analytics.manage',
      'dashboard.manage'
    ]
  },
  manager: {
    role: 'manager',
    displayName: 'Manager',
    routePrefix: '/manager',
    defaultPermissions: [
      'users.read',
      'users.update',
      'posts.manage',
      'comments.manage',
      'reports.read',
      'analytics.read',
      'dashboard.read'
    ]
  },
  manager_clubs: {
    role: 'manager_clubs',
    displayName: 'Quản lý CLB',
    routePrefix: '/club-manager',
    defaultPermissions: ['posts.manage', 'dashboard.read']
  },
  hr: {
    role: 'hr',
    displayName: 'HR',
    routePrefix: '/hr',
    defaultPermissions: ['users.read', 'users.create', 'users.update', 'posts.manage', 'reports.read', 'analytics.read', 'dashboard.read']
  },
  sponsor: {
    role: 'sponsor',
    displayName: 'Sponsor',
    routePrefix: '/sponsor',
    defaultPermissions: ['dashboard.read', 'posts.manage', 'analytics.read']
  },
  mod: {
    role: 'mod',
    displayName: 'Moderator',
    routePrefix: '/mod',
    defaultPermissions: ['posts.read', 'posts.update', 'posts.delete', 'comments.manage', 'reports.read', 'dashboard.read']
  },
  user: {
    role: 'user',
    displayName: 'User',
    routePrefix: '/user',
    defaultPermissions: ['posts.read', 'posts.create', 'comments.create', 'comments.read', 'dashboard.read']
  },
  viewer: {
    role: 'viewer',
    displayName: 'Viewer',
    routePrefix: '/viewer',
    defaultPermissions: ['posts.read', 'comments.read', 'dashboard.read']
  }
};

export const getRoutePrefix = (role: UserRole): string => ROLE_CONFIGS[role]?.routePrefix || '/';

export const getDefaultPermissions = (role: UserRole) => ROLE_CONFIGS[role]?.defaultPermissions || [];
