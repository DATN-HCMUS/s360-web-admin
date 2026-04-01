import apiClient from 'shared/api/client';
import type { ApiResponse } from 'shared/types/common';
import type {
  ApproveMemberInput,
  CompanyInvite,
  CreateInviteInput,
  PendingMember,
  RawCompanyInvite,
  UpdateMemberRoleInput
} from '../model/types';

const mapInvite = (invite: RawCompanyInvite): CompanyInvite => ({
  id: invite.id,
  email: invite.email,
  role: invite.role,
  status: invite.status,
  token: invite.token,
  expiresAt: invite.expires_at ?? invite.expiresAt ?? '',
  createdAt: invite.created_at ?? invite.createdAt ?? ''
});

export const hrTeamApi = {
  listPendingMembers: async (): Promise<PendingMember[]> => {
    const { data } = await apiClient.get<ApiResponse<PendingMember[]>>('/admin/hr/members/pending');
    return data.data;
  },

  approveMember: async ({ memberId, role, permissions }: ApproveMemberInput): Promise<void> => {
    await apiClient.post(`/admin/hr/members/${memberId}/approve`, {
      role,
      permissions: permissions ?? undefined
    });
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

  removeMember: async (memberId: string): Promise<void> => {
    await apiClient.delete(`/admin/hr/members/${memberId}`);
  }
};
