import type { UserRole } from 'shared/access-control/types';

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

/** Resolve role from email pattern (no API, no mockUsers). */
export function resolveDevRoleFromEmail(email: string): UserRole {
  const normalized = email.trim().toLowerCase();

  if (normalized.includes('manager_club') || normalized.includes('club') || normalized.includes('clb')) {
    return 'manager_clubs';
  }
  if (normalized.startsWith('admin')) return 'admin';
  if (normalized.startsWith('hr')) return 'hr';
  if (normalized.startsWith('mod')) return 'mod';
  if (normalized.startsWith('manager')) return 'manager';
  if (normalized.startsWith('sponsor')) return 'sponsor';

  return 'manager_clubs';
}

/** Dev-only login — no API call, no mockUsers. */
export async function devLogin(email: string, _password: string): Promise<{ access_token: string; refresh_token: string }> {
  const role = resolveDevRoleFromEmail(email);
  const access = createDevAccessToken(role);
  return {
    access_token: access,
    refresh_token: `${access}_refresh`
  };
}
