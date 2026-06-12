import { Box, Tooltip } from '@mui/material';
import { LockOutlined } from '@mui/icons-material';
import type { ReactNode } from 'react';
import { useAccessControl } from '../hooks';
import type { Permission, PermissionAction, PermissionResource } from '../types';
import { useTranslation } from 'react-i18next';

interface PermissionGuardProps {
  children: ReactNode;
  permission?: Permission;
  action?: PermissionAction;
  resource?: PermissionResource;
  fallback?: ReactNode;
  hideIfNoPermission?: boolean;
}

export default function PermissionGuard({
  children,
  permission,
  action,
  resource,
  fallback,
  hideIfNoPermission = false
}: PermissionGuardProps) {
  const { t } = useTranslation();
  const { hasPermission, can } = useAccessControl();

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

    return (
      <Tooltip title={t("permission.noPermission")} placement="top" arrow>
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
            fontSize: '0.8rem'
          }}
        >
          <LockOutlined sx={{ fontSize: '0.95rem' }} />
        </Box>
      </Tooltip>
    );
  }

  return <>{children}</>;
}
