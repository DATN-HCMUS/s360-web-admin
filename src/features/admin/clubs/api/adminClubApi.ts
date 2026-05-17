import apiClient from 'shared/api/client';
import { mockClubApi } from './__mocks__';
import type {
  AdminClub,
  AdminClubDashboard,
  AdminMemberRequest,
  AdminClubSettings,
  AdminFormQuestion,
  Organization,
  CreateClubPayload,
  UpdateClubSettingsInput,
  UpdateFormQuestionsInput,
  MemberRequestFilters,
  PagedResult
} from '../model/types';

const IS_DEV = import.meta.env.DEV;

export const adminClubApi = {
  listOrganizations: async (search?: string): Promise<Organization[]> => {
    if (IS_DEV) return mockClubApi.listOrganizations(search);
    const { data } = await apiClient.get<Organization[]>('/admin/organizations', { params: search ? { search } : {} });
    return data;
  },

  createOrganization: async (input: Partial<Organization>): Promise<Organization> => {
    if (IS_DEV) return mockClubApi.createOrganization(input);
    const { data } = await apiClient.post<Organization>('/admin/organizations', input);
    return data;
  },

  createClub: async (input: CreateClubPayload): Promise<AdminClub> => {
    if (IS_DEV) return mockClubApi.createClub(input);
    const { data } = await apiClient.post<AdminClub>('/admin/clubs', input);
    return data;
  },

  listManagedClubs: async (): Promise<AdminClub[]> => {
    if (IS_DEV) return mockClubApi.listManagedClubs();
    const { data } = await apiClient.get<AdminClub[]>('/admin/clubs/managed');
    return data;
  },

  getDashboard: async (clubId: string): Promise<AdminClubDashboard> => {
    if (IS_DEV) return mockClubApi.getDashboard(clubId);
    const { data } = await apiClient.get<AdminClubDashboard>(`/admin/clubs/${clubId}/dashboard`);
    return data;
  },

  getSettings: async (clubId: string): Promise<AdminClubSettings> => {
    if (IS_DEV) return mockClubApi.getSettings(clubId);
    const { data } = await apiClient.get<AdminClubSettings>(`/admin/clubs/${clubId}/settings`);
    return data;
  },

  updateSettings: async ({ clubId, input }: { clubId: string; input: UpdateClubSettingsInput }): Promise<AdminClubSettings> => {
    if (IS_DEV) return mockClubApi.updateSettings({ clubId, input });
    const { data } = await apiClient.patch<AdminClubSettings>(`/admin/clubs/${clubId}/settings`, input);
    return data;
  },

  getFormQuestions: async (clubId: string): Promise<AdminFormQuestion[]> => {
    if (IS_DEV) return mockClubApi.getFormQuestions(clubId);
    const { data } = await apiClient.get<AdminFormQuestion[]>(`/admin/clubs/${clubId}/form-questions`);
    return data;
  },

  updateFormQuestions: async ({ clubId, input }: { clubId: string; input: UpdateFormQuestionsInput }): Promise<AdminFormQuestion[]> => {
    if (IS_DEV) return mockClubApi.updateFormQuestions({ clubId, input });
    const { data } = await apiClient.put<AdminFormQuestion[]>(`/admin/clubs/${clubId}/form-questions`, input);
    return data;
  },

  listMemberRequests: async (clubId: string, filters?: MemberRequestFilters): Promise<PagedResult<AdminMemberRequest>> => {
    if (IS_DEV) return mockClubApi.listMemberRequests(clubId, filters);
    const params: Record<string, string | number> = {};
    if (filters?.status && filters.status !== 'all') params.status = filters.status;
    if (filters?.search) params.search = filters.search;
    if (filters?.page !== undefined) params.page = filters.page;
    if (filters?.pageSize !== undefined) params.pageSize = filters.pageSize;

    const { data } = await apiClient.get<PagedResult<AdminMemberRequest>>(`/admin/clubs/${clubId}/member-requests`, { params });
    return data;
  },

  getMemberRequest: async (requestId: string): Promise<AdminMemberRequest> => {
    if (IS_DEV) return mockClubApi.getMemberRequest(requestId);
    const { data } = await apiClient.get<AdminMemberRequest>(`/admin/clubs/member-requests/${requestId}`);
    return data;
  },

  approveRequest: async ({ requestId }: { requestId: string }): Promise<AdminMemberRequest> => {
    if (IS_DEV) return mockClubApi.approveRequest({ requestId });
    const { data } = await apiClient.post<AdminMemberRequest>(`/admin/clubs/member-requests/${requestId}/approve`);
    return data;
  },

  rejectRequest: async ({ requestId, reason }: { requestId: string; reason?: string }): Promise<AdminMemberRequest> => {
    if (IS_DEV) return mockClubApi.rejectRequest({ requestId, reason });
    const { data } = await apiClient.post<AdminMemberRequest>(`/admin/clubs/member-requests/${requestId}/reject`, { reason });
    return data;
  }
};
