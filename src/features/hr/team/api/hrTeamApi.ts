import apiClient from 'shared/api/client';
import type { ApiResponse } from 'shared/types/common';
import type {
  ActiveMember,
  AddInviteDomainInput,
  CompanyInvite,
  CreateInviteInput,
  DeactivateMemberInput,
  InviteDomainPolicy,
  ReactivateMemberInput,
  RawCompanyInvite,
  TeamInviteItem,
  UpdateMemberRoleInput
} from '../model/types';

type RawActiveMember = {
  id: string;
  account_id?: string;
  accountId?: string;
  email: string;
  role: string;
  status: string;
  permissions?: Record<string, unknown> | null;
  joined_at?: string;
  joinedAt?: string;
  created_at?: string;
  createdAt?: string;
  updated_at?: string;
  updatedAt?: string;
};

type RawTeamInviteItem = {
  id: string;
  email: string;
  role: TeamInviteItem['role'];
  status: string;
  expires_at?: string;
  expiresAt?: string;
  created_at?: string;
  createdAt?: string;
};

type RawInviteDomainPolicy = {
  primary_domain?: string | null;
  primaryDomain?: string | null;
  whitelist_domains?: Array<{
    id: string;
    domain: string;
    created_at?: string;
    createdAt?: string;
  }>;
  whitelistDomains?: Array<{
    id: string;
    domain: string;
    created_at?: string;
    createdAt?: string;
  }>;
};

const mapInvite = (invite: RawCompanyInvite): CompanyInvite => ({
  id: invite.id,
  email: invite.email,
  role: invite.role,
  status: invite.status,
  token: invite.token,
  expiresAt: invite.expires_at ?? invite.expiresAt ?? '',
  createdAt: invite.created_at ?? invite.createdAt ?? ''
});

const mapActiveMember = (member: RawActiveMember): ActiveMember => ({
  id: member.id,
  accountId: member.account_id ?? member.accountId,
  email: member.email,
  role: member.role,
  status: member.status,
  permissions: member.permissions,
  joinedAt: member.joined_at ?? member.joinedAt ?? '',
  createdAt: member.created_at ?? member.createdAt ?? '',
  updatedAt: member.updated_at ?? member.updatedAt ?? ''
});

const mapTeamInvite = (invite: RawTeamInviteItem): TeamInviteItem => ({
  id: invite.id,
  email: invite.email,
  role: invite.role,
  status: invite.status,
  expiresAt: invite.expires_at ?? invite.expiresAt ?? '',
  createdAt: invite.created_at ?? invite.createdAt ?? ''
});

const mapInviteDomainPolicy = (policy: RawInviteDomainPolicy): InviteDomainPolicy => {
  const whitelistDomains = policy.whitelist_domains ?? policy.whitelistDomains ?? [];

  return {
    primaryDomain: policy.primary_domain ?? policy.primaryDomain ?? null,
    whitelistDomains: whitelistDomains.map((domain) => ({
      id: domain.id,
      domain: domain.domain,
      createdAt: domain.created_at ?? domain.createdAt ?? ''
    }))
  };
};

export const hrTeamApi = {
  listActiveMembers: async (): Promise<ActiveMember[]> => {
    const { data } = await apiClient.get<ApiResponse<RawActiveMember[]>>('/admin/hr/members');
    return (data.data ?? []).map(mapActiveMember);
  },

  listInvites: async (): Promise<TeamInviteItem[]> => {
    const { data } = await apiClient.get<ApiResponse<RawTeamInviteItem[]>>('/admin/hr/invites');
    return (data.data ?? []).map(mapTeamInvite);
  },

  getInviteDomainPolicy: async (): Promise<InviteDomainPolicy> => {
    const { data } = await apiClient.get<ApiResponse<RawInviteDomainPolicy>>('/admin/hr/invites/domains');
    return mapInviteDomainPolicy(data.data);
  },

  addInviteDomain: async (input: AddInviteDomainInput): Promise<void> => {
    await apiClient.post('/admin/hr/invites/domains', { domain: input.domain });
  },

  removeInviteDomain: async (domainId: string): Promise<void> => {
    await apiClient.delete(`/admin/hr/invites/domains/${domainId}`);
  },

  createInvite: async (input: CreateInviteInput): Promise<CompanyInvite> => {
    const { data } = await apiClient.post<ApiResponse<RawCompanyInvite>>('/admin/hr/invites', {
      email: input.email,
      role: input.role
    });
    return mapInvite(data.data);
  },

  revokeInvite: async (inviteId: string): Promise<void> => {
    await apiClient.post(`/admin/hr/invites/${inviteId}/revoke`);
  },

  updateMemberRole: async ({ memberId, role }: UpdateMemberRoleInput): Promise<void> => {
    await apiClient.patch(`/admin/hr/members/${memberId}/role`, { role });
  },

  deactivateMember: async ({ memberId, reassignToMemberId, reason }: DeactivateMemberInput): Promise<void> => {
    await apiClient.post(`/admin/hr/members/${memberId}/deactivate`, {
      reassignToMemberId: reassignToMemberId || undefined,
      reason: reason?.trim() || undefined
    });
  },

  reactivateMember: async ({ memberId }: ReactivateMemberInput): Promise<void> => {
    await apiClient.post(`/admin/hr/members/${memberId}/reactivate`);
  }
};
