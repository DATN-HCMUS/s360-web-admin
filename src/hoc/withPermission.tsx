import { ReactNode } from 'react';
import { Box, Tooltip } from '@mui/material';
import { LockOutlined } from '@mui/icons-material';
import { usePermissions } from 'hooks/usePermissions';
import type { Permission, PermissionAction, PermissionResource } from 'types';

interface WithPermissionProps {
  children: ReactNode;
  permission?: Permission;
  action?: PermissionAction;
  resource?: PermissionResource;
  fallback?: ReactNode;
  hideIfNoPermission?: boolean;
}

/**
 * HOC to conditionally render based on permissions
 * 
 * Usage:
 * 1. With specific permission:
 *    <WithPermission permission="users.create">...</WithPermission>
 * 
 * 2. With action + resource:
 *    <WithPermission action="delete" resource="posts">...</WithPermission>
 * 
 * 3. Hide instead of showing fallback:
 *    <WithPermission permission="users.delete" hideIfNoPermission>...</WithPermission>
 */
export function WithPermission({
  children,
  permission,
  action,
  resource,
  fallback,
  hideIfNoPermission = false,
}: WithPermissionProps) {
  const { hasPermission, can } = usePermissions();

  let hasAccess = false;

  if (permission) {
    hasAccess = hasPermission(permission);
  } else if (action && resource) {
    hasAccess = can(action, resource);
  }

  if (!hasAccess) {
    if (hideIfNoPermission) {
      return null;
    }

    if (fallback) {
      return <>{fallback}</>;
    }

    // Default compact fallback — a small locked placeholder.
    // Mimics the ref's pattern: hidden/locked state is subtle, not loud.
    // Use `fallback` prop to provide a custom warning when needed.
    return (
      <Tooltip title="No permission" placement="top" arrow>
        <Box
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            px: 1.5,
            py: 0.75,
            borderRadius: 1,
            border: '1px dashed',
            borderColor: 'divider',
            color: 'text.disabled',
            cursor: 'not-allowed',
            userSelect: 'none',
            gap: 0.5,
            fontSize: '0.8rem',
          }}
        >
          <LockOutlined sx={{ fontSize: '0.95rem' }} />
        </Box>
      </Tooltip>
    );
  }

  return <>{children}</>;
}

/**
 * HOC function to wrap components with permission protection
 */
export function withPermission<P extends object>(
  Component: React.ComponentType<P>,
  permission?: Permission,
  action?: PermissionAction,
  resource?: PermissionResource
) {
  return function ProtectedComponent(props: P) {
    return (
      <WithPermission permission={permission} action={action} resource={resource}>
        <Component {...props} />
      </WithPermission>
    );
  };
}
