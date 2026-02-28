import type { RoleConfig, UserRole } from 'types';

// ==============================|| ROLE CONFIGURATIONS ||============================== //

export const ROLE_CONFIGS: Record<UserRole, RoleConfig> = {
  admin: {
    role: 'admin',
    displayName: 'Administrator',
    routePrefix: '/admin',
    defaultPermissions: [
      // Full access to everything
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
  hr: {
    role: 'hr',
    displayName: 'HR',
    routePrefix: '/hr',
    defaultPermissions: ['users.read', 'users.create', 'users.update', 'posts.manage', 'reports.read', 'analytics.read', 'dashboard.read']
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

// Helper function to get route prefix by role
export const getRoutePrefix = (role: UserRole): string => {
  return ROLE_CONFIGS[role]?.routePrefix || '/';
};

// Helper function to get default permissions by role
export const getDefaultPermissions = (role: UserRole) => {
  return ROLE_CONFIGS[role]?.defaultPermissions || [];
};
