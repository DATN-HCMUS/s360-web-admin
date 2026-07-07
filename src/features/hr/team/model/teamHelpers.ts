import type { CompanyInviteRole } from './types';
import { COMPANY_MEMBER_ROLES, COMPANY_MEMBER_ROLE_LABELS } from 'shared/constants/roles';

export type TeamTab = 'overview' | 'members' | 'invites' | 'domains';

export const roleOptions: Array<{ value: CompanyInviteRole; label: string }> = [
  { value: COMPANY_MEMBER_ROLES.OWNER, label: COMPANY_MEMBER_ROLE_LABELS[COMPANY_MEMBER_ROLES.OWNER] },
  { value: COMPANY_MEMBER_ROLES.ADMIN_HR, label: COMPANY_MEMBER_ROLE_LABELS[COMPANY_MEMBER_ROLES.ADMIN_HR] },
  { value: COMPANY_MEMBER_ROLES.MEMBER_HR, label: COMPANY_MEMBER_ROLE_LABELS[COMPANY_MEMBER_ROLES.MEMBER_HR] }
];

export const getErrorMessage = (err: unknown, fallback: string): string => {
  const axiosErr = err as import('axios').AxiosError<{ message?: string }>;
  return axiosErr?.response?.data?.message ?? axiosErr?.message ?? fallback;
};

export const mapMemberRoleToInviteRole = (role: string): CompanyInviteRole => {
  if (role === COMPANY_MEMBER_ROLES.OWNER) return COMPANY_MEMBER_ROLES.OWNER;
  if (role === 'admin' || role === COMPANY_MEMBER_ROLES.ADMIN_HR) return COMPANY_MEMBER_ROLES.ADMIN_HR;
  return COMPANY_MEMBER_ROLES.MEMBER_HR;
};

export const formatRole = (role: string): string => {
  if (role === COMPANY_MEMBER_ROLES.OWNER) return COMPANY_MEMBER_ROLE_LABELS[COMPANY_MEMBER_ROLES.OWNER];
  if (role === 'admin' || role === COMPANY_MEMBER_ROLES.ADMIN_HR) return COMPANY_MEMBER_ROLE_LABELS[COMPANY_MEMBER_ROLES.ADMIN_HR];
  if (role === 'member' || role === COMPANY_MEMBER_ROLES.MEMBER_HR) return COMPANY_MEMBER_ROLE_LABELS[COMPANY_MEMBER_ROLES.MEMBER_HR];
  return role;
};

export const formatStatus = (status: string): string => {
  if (!status) return 'Không xác định';
  const normalizedStatus = status.trim().toLowerCase();
  const statusLabelMap: Record<string, string> = {
    active: 'Đang hoạt động',
    inactive: 'Đã vô hiệu hóa',
    accepted: 'Đã chấp nhận',
    sent: 'Đã gửi',
    pending: 'Chờ xử lý',
    expired: 'Hết hạn',
    revoked: 'Đã thu hồi'
  };
  if (statusLabelMap[normalizedStatus]) return statusLabelMap[normalizedStatus];
  return status
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
};

export const statusColor = (status: string): 'default' | 'success' | 'warning' | 'error' => {
  if (status === 'active' || status === 'accepted' || status === 'sent') return 'success';
  if (status === 'pending' || status === 'expired') return 'warning';
  if (status === 'revoked' || status === 'inactive') return 'error';
  return 'default';
};
