import { useAppSelector } from 'app/store/hooks';
import type { Permission, PermissionAction, PermissionResource, UserRole } from '../types';

export const useAccessControl = () => {
  const { role } = useAppSelector((state) => state.adminAuth);

  const hasRole = (roles: UserRole | UserRole[]): boolean => {
    if (!role) return false;
    const roleArray = Array.isArray(roles) ? roles : [roles];
    return roleArray.includes(role as UserRole);
  };

  const hasPermission = (permissions: Permission | Permission[]): boolean => {
    if (!role) return false;

    const permArray = Array.isArray(permissions) ? permissions : [permissions];
    const roleKey = role.toUpperCase();

    if (roleKey === 'ADMIN' || roleKey === 'MANAGER') return true;

    if (roleKey === 'HR') {
      return permArray.every((p) => p.startsWith('users') || p.startsWith('scholarships') || p.startsWith('candidates'));
    }

    if (roleKey === 'MOD') {
      return permArray.every((p) => p.startsWith('posts') || p.startsWith('comments') || p.startsWith('reports'));
    }

    return false;
  };

  const can = (action: PermissionAction, resource: PermissionResource): boolean => {
    if (!role) return false;
    const permission = `${resource}.${action}` as Permission;
    const managePerm = `${resource}.manage` as Permission;
    return hasPermission(permission) || hasPermission(managePerm);
  };

  const canCreate = (resource: PermissionResource) => can('create', resource);
  const canRead = (resource: PermissionResource) => can('read', resource);
  const canUpdate = (resource: PermissionResource) => can('update', resource);
  const canDelete = (resource: PermissionResource) => can('delete', resource);
  const canManage = (resource: PermissionResource) => can('manage', resource);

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

