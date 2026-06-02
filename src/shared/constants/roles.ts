/**
 * Centralized role constants.
 * Use these instead of hardcoding role strings in UI code.
 */

// Platform-level roles (admin system)
export const PLATFORM_ROLES = {
  ADMIN: 'ADMIN',
  MOD: 'MOD',
  HR: 'HR',
  MANAGER: 'MANAGER',
} as const;

export type PlatformRole = (typeof PLATFORM_ROLES)[keyof typeof PLATFORM_ROLES];

// Company-level HR member roles
export const COMPANY_MEMBER_ROLES = {
  OWNER: 'owner',
  ADMIN_HR: 'admin_hr',
  MEMBER_HR: 'member_hr',
} as const;

export type CompanyMemberRole = (typeof COMPANY_MEMBER_ROLES)[keyof typeof COMPANY_MEMBER_ROLES];

// Labels for display
export const COMPANY_MEMBER_ROLE_LABELS: Record<CompanyMemberRole, string> = {
  [COMPANY_MEMBER_ROLES.OWNER]: 'Chủ sở hữu',
  [COMPANY_MEMBER_ROLES.ADMIN_HR]: 'Quản trị HR',
  [COMPANY_MEMBER_ROLES.MEMBER_HR]: 'Thành viên HR',
};
