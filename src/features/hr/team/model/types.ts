export type CompanyInviteRole = 'owner' | 'admin_hr' | 'member_hr';

export interface CompanyInvite {
  id: string;
  email: string;
  role: CompanyInviteRole;
  status: string;
  token: string;
  expiresAt: string;
  createdAt: string;
}

export interface RawCompanyInvite {
  id: string;
  email: string;
  role: CompanyInviteRole;
  status: string;
  token: string;
  expires_at?: string;
  expiresAt?: string;
  created_at?: string;
  createdAt?: string;
}

export interface CreateInviteInput {
  email: string;
  role: CompanyInviteRole;
}

export interface PendingMember {
  id: string;
  accountId: string;
  email: string;
  role: string;
  status: string;
  permissions?: Record<string, unknown> | null;
  createdAt: string;
}

export interface ApproveMemberInput {
  memberId: string;
  role: CompanyInviteRole;
  permissions?: Record<string, unknown> | null;
}

export interface UpdateMemberRoleInput {
  memberId: string;
  role: CompanyInviteRole;
}
