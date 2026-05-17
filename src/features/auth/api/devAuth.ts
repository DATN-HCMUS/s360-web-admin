import type { UserRole } from 'shared/access-control/types';
import { MOCK_USERS } from '../login/mockUsers';

/** Fake JWT for local dev — decoded by jwt-decode in useAdminAuthController. */
export function createDevAccessToken(role: UserRole): string {
  const header = btoa(JSON.stringify({ alg: 'none', typ: 'JWT' }));
  const payload = btoa(
    JSON.stringify({
      role,
      sub: 'dev-mock',
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7
    })
  );
  return `${header}.${payload}.dev-mock-signature`;
}

/** Resolve role from mock user list or email pattern (no API). */
export function resolveDevRoleFromEmail(email: string): UserRole {
  const normalized = email.trim().toLowerCase();
  const mock = MOCK_USERS.find((u) => u.email.toLowerCase() === normalized);
  if (mock) return mock.user.role;

  if (normalized.includes('manager_club') || normalized.startsWith('club@') || normalized.startsWith('club-')) {
    return 'manager_clubs';
  }
  if (normalized.startsWith('admin')) return 'admin';
  if (normalized.startsWith('hr')) return 'hr';
  if (normalized.startsWith('mod')) return 'mod';
  if (normalized.startsWith('manager')) return 'manager';

  return 'hr';
}

/** Dev-only login — uses mockUsers, never calls backend. */
export async function devLogin(email: string, password: string): Promise<{ access_token: string; refresh_token: string }> {
  const { mockLogin } = await import('../login/mockUsers');
  const { user, token } = await mockLogin(email, password);
  const role = user.role || resolveDevRoleFromEmail(email);
  const access = token || createDevAccessToken(role);
  return {
    access_token: access,
    refresh_token: `${access}_refresh`
  };
}
