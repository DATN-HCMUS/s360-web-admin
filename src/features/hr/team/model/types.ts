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

export interface TeamInviteItem {
  id: string;
  email: string;
  role: CompanyInviteRole;
  status: string;
  expiresAt: string;
  createdAt: string;
}

export interface InviteDomainItem {
  id: string;
  domain: string;
  createdAt: string;
}

export interface InviteDomainPolicy {
  primaryDomain: string | null;
  whitelistDomains: InviteDomainItem[];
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

export interface ActiveMember {
  id: string;
  accountId: string;
  email: string;
  role: string;
  status: string;
  permissions?: Record<string, unknown> | null;
  joinedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateMemberRoleInput {
  memberId: string;
  role: CompanyInviteRole;
}

export interface DeactivateMemberInput {
  memberId: string;
  reassignToMemberId?: string;
  reason?: string;
}

export interface ReactivateMemberInput {
  memberId: string;
}

export interface AddInviteDomainInput {
  domain: string;
}
