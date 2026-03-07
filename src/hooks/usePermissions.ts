import { useAppSelector } from 'redux/hooks';
import type { UserRole, Permission, PermissionResource, PermissionAction } from 'types';

export const usePermissions = () => {
  const { role } = useAppSelector((state) => state.adminAuth);

  // Check if user has specific role(s)
  const hasRole = (roles: UserRole | UserRole[]): boolean => {
    if (!role) return false; // Changed from `!user` to `!role` as per the provided code edit
    const roleArray = Array.isArray(roles) ? roles : [roles];
    return roleArray.includes(role as UserRole);
  };

  // Check if user has specific permission(s)
  const hasPermission = (permissions: Permission | Permission[]): boolean => {
    if (!role) return false;

    // Simplistic RBAC mapping for demo purposes since we don't have a permission array yet
    const permArray = Array.isArray(permissions) ? permissions : [permissions];
    const roleKey = role.toUpperCase();

    // Simulate resolving permissions by role
    if (roleKey === 'ADMIN' || roleKey === 'MANAGER') return true; // Has everything

    if (roleKey === 'HR') {
      return permArray.every((p) => p.startsWith('users') || p.startsWith('scholarships') || p.startsWith('candidates'));
    }

    if (roleKey === 'MOD') {
      return permArray.every((p) => p.startsWith('posts') || p.startsWith('comments') || p.startsWith('reports'));
    }

    return false;
  };

  // Check if user can perform action on resource
  const can = (action: PermissionAction, resource: PermissionResource): boolean => {
    if (!role) return false;
    const permission = `${resource}.${action}` as Permission;
    const managePerm = `${resource}.manage` as Permission;
    return hasPermission(permission) || hasPermission(managePerm);
  };

  // Shorthand methods
  const canCreate = (resource: PermissionResource) => can('create', resource);
  const canRead = (resource: PermissionResource) => can('read', resource);
  const canUpdate = (resource: PermissionResource) => can('update', resource);
  const canDelete = (resource: PermissionResource) => can('delete', resource);
  const canManage = (resource: PermissionResource) => can('manage', resource);

  // Role checks
  const isAdmin = (): boolean => role?.toUpperCase() === 'ADMIN';
  const isManager = (): boolean => role?.toUpperCase() === 'MANAGER';
  const isMod = (): boolean => role?.toUpperCase() === 'MOD';
  const isHR = (): boolean => role?.toUpperCase() === 'HR';
  const isUser = (): boolean => role?.toUpperCase() === 'USER';

  return {
    role,
    hasRole,
    hasPermission,
    can,
    canCreate,
    canRead,
    canUpdate,
    canDelete,
    canManage,
    isAdmin,
    isManager,
    isMod,
    isHR,
    isUser
  };
};
