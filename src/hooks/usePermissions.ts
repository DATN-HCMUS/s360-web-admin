import { useAppSelector } from 'redux/hooks';
import type { UserRole, Permission, PermissionResource, PermissionAction } from 'types';

export const usePermissions = () => {
  const { user } = useAppSelector((state) => state.auth);

  // Check if user has specific role(s)
  const hasRole = (roles: UserRole | UserRole[]): boolean => {
    if (!user) return false;
    const roleArray = Array.isArray(roles) ? roles : [roles];
    return roleArray.includes(user.role);
  };

  // Check if user has specific permission(s)
  const hasPermission = (permissions: Permission | Permission[]): boolean => {
    if (!user) return false;
    const permArray = Array.isArray(permissions) ? permissions : [permissions];
    return permArray.some((perm) => user.permissions.includes(perm));
  };

  // Check if user can perform action on resource
  const can = (action: PermissionAction, resource: PermissionResource): boolean => {
    if (!user) return false;
    const permission = `${resource}.${action}` as Permission;
    return user.permissions.includes(permission) || user.permissions.includes(`${resource}.manage` as Permission);
  };

  // Shorthand methods
  const canCreate = (resource: PermissionResource) => can('create', resource);
  const canRead = (resource: PermissionResource) => can('read', resource);
  const canUpdate = (resource: PermissionResource) => can('update', resource);
  const canDelete = (resource: PermissionResource) => can('delete', resource);
  const canManage = (resource: PermissionResource) => can('manage', resource);

  // Role checks
  const isAdmin = (): boolean => user?.role === 'admin';
  const isManager = (): boolean => user?.role === 'manager';
  const isMod = (): boolean => user?.role === 'mod';
  const isUser = (): boolean => user?.role === 'user';

  return {
    user,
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
    isUser,
  };
};
