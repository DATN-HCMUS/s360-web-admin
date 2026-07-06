import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAppSelector } from 'app/store/hooks';
import { getRoutePrefix } from '../rbac/roleConfig';
import type { UserRole } from '../types';

interface RoleGuardProps {
  children: ReactNode;
  allowedRoles: UserRole[];
  redirectTo?: string;
}

export default function RoleGuard({ children, allowedRoles, redirectTo }: RoleGuardProps) {
  const { role, isAuthenticated } = useAppSelector((state) => state.adminAuth);

  if (!isAuthenticated || !role) {
    return <Navigate to="/auth/login" replace />;
  }

  const normalized = role.toLowerCase().replace(/-/g, '_');
  const currentRole = (normalized === 'manager_clubs' || normalized === 'managerclubs' ? 'manager_clubs' : normalized) as UserRole;

  if (!allowedRoles.includes(currentRole)) {
    const userDashboard = redirectTo || getRoutePrefix(currentRole);
    return <Navigate to={userDashboard} replace />;
  }

  return <>{children}</>;
}
