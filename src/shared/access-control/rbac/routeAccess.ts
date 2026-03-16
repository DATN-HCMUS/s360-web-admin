const ROLE_ROUTE_MAP: Record<string, string> = {
  HR: '/hr/dashboard',
  MANAGER: '/manager',
  ADMIN: '/admin',
  MOD: '/mod'
};

export const getRoleDashboardRoute = (role: string): string => ROLE_ROUTE_MAP[role.toUpperCase()] ?? '/hr';

