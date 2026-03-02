import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAppSelector } from 'redux/hooks';
import { getRoutePrefix } from 'config/roles';
import type { UserRole } from 'types';

interface WithRoleProps {
  children: ReactNode;
  allowedRoles: UserRole[];
  redirectTo?: string;
}

/**
 * HOC to protect routes based on user roles
 * Usage: <WithRole allowedRoles={['admin', 'mod']}>...</WithRole>
 */
export function WithRole({ children, allowedRoles, redirectTo }: WithRoleProps) {
  // Use adminAuth for the admin panel routes
  const { role, isAuthenticated } = useAppSelector((state) => state.adminAuth);

  // Not logged in → redirect to login
  if (!isAuthenticated || !role) {
    return <Navigate to="/auth/login" replace />;
  }

  const currentRole = role.toLowerCase() as UserRole;

  // Check if user's role is allowed
  if (!allowedRoles.includes(currentRole)) {
    // Redirect to user's own dashboard based on their role
    const userDashboard = redirectTo || getRoutePrefix(currentRole);
    return <Navigate to={userDashboard} replace />;
  }

  return <>{children}</>;
}

/**
 * HOC function to wrap components with role protection
 * Usage: export default withRole(MyComponent, ['admin']);
 */
export function withRole<P extends object>(Component: React.ComponentType<P>, allowedRoles: UserRole[], redirectTo = '/unauthorized') {
  return function ProtectedComponent(props: P) {
    return (
      <WithRole allowedRoles={allowedRoles} redirectTo={redirectTo}>
        <Component {...props} />
      </WithRole>
    );
  };
}
