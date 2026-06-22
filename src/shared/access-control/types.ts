export type UserRole = 'admin' | 'sponsor' | 'hr' | 'mod' | 'manager' | 'manager_clubs' | 'user' | 'viewer';

export type PermissionAction = 'create' | 'read' | 'update' | 'delete' | 'manage' | 'moderate';

export type PermissionResource = 'users' | 'posts' | 'comments' | 'reports' | 'settings' | 'analytics' | 'dashboard';

export type Permission = `${PermissionResource}.${PermissionAction}`;

export interface RoleConfig {
  role: UserRole;
  defaultPermissions: Permission[];
  routePrefix: string;
  displayName: string;
}
