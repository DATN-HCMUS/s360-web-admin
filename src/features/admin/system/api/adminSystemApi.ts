/* eslint-disable @typescript-eslint/no-explicit-any */
import apiClient from 'shared/api/client';
import type {
  SystemClub,
  SystemClubStatus,
  ClubCreationRequest,
  ClubRequestStatus,
  SystemOrganization,
  OrgStatus,
  SystemClubFilters,
  ClubRequestFilters,
  PagedResult
} from '../model/types';

// ─── Mappers ─────────────────────────────────────────────────────────────────

function mapClubStatus(s: string): SystemClubStatus {
  if (s === 'active' || s === 'published') return 'active';
  if (s === 'suspended' || s === 'inactive') return 'suspended';
  return 'pending_approval'; // draft, unknown
}

function mapClub(c: any): SystemClub {
  return {
    id: c.id,
    name: c.name,
    description: c.description ?? undefined,
    logoUrl: c.logo_url ?? undefined,
    organizationId: c.organization_id ?? undefined,
    organizationName: c.organization_name ?? undefined,
    status: mapClubStatus(c.status),
    memberCount: c.members_count ?? 0,
    pendingRequests: 0,
    adminId: '',
    adminName: '',
    adminEmail: '',
    adminAvatarUrl: undefined,
    tags: c.tags ?? [],
    createdAt: c.created_at ? new Date(c.created_at).toISOString() : new Date().toISOString()
  };
}

function mapClubRequest(r: any): ClubCreationRequest {
  return {
    id: r.id,
    submittedAt: r.submitted_at ? new Date(r.submitted_at).toISOString() : new Date().toISOString(),
    status: r.status as ClubRequestStatus,
    rejectionReason: r.rejection_reason ?? undefined,
    reviewedAt: r.reviewed_at ? new Date(r.reviewed_at).toISOString() : undefined,
    reviewedBy: r.reviewed_by ?? undefined,
    reviewedByName: r.reviewed_by_name ?? r.reviewer?.full_name ?? r.reviewer_name ?? undefined,
    requester: {
      id: r.requester?.account_id ?? '',
      fullName: r.requester?.full_name ?? '',
      email: r.requester?.email ?? '',
      avatarUrl: r.requester?.avatar_url ?? undefined
    },
    club: {
      name: r.club?.name ?? '',
      description: r.club?.description ?? '',
      tags: r.club?.tags ?? [],
      logoUrl: undefined,
      privacyMode: (r.club?.privacy_mode as 'public' | 'private') ?? 'public',
      contactEmail: r.club?.contact_email ?? undefined
    },
    organization: {
      id: r.organization?.id ?? undefined,
      name: r.organization?.name ?? r.organization?.new_org_name ?? '',
      isNew: r.organization?.is_new ?? false,
      description: r.organization?.new_org_description ?? undefined,
      website: r.organization?.new_org_website ?? undefined
    }
  };
}

function mapOrganization(o: any): SystemOrganization {
  return {
    id: o.id,
    name: o.name,
    description: o.description ?? undefined,
    website: o.website_url ?? undefined,
    status: o.status as OrgStatus,
    clubCount: o.club_count ?? 0,
    createdAt: o.created_at ? new Date(o.created_at).toISOString() : new Date().toISOString()
  };
}

// ─── API ─────────────────────────────────────────────────────────────────────

export const adminSystemApi = {
  listAllClubs: async (filters?: SystemClubFilters): Promise<PagedResult<SystemClub>> => {
    const params: Record<string, string | number> = {};
    if (filters?.status && filters.status !== 'all') params.status = filters.status;
    if (filters?.search) params.search = filters.search;
    if (filters?.organizationId) params.organization_id = filters.organizationId;
    if (filters?.page !== undefined) params.page = filters.page + 1; // BE is 1-based
    if (filters?.pageSize !== undefined) params.limit = filters.pageSize;

    const response = await apiClient.get('/admin/system/clubs', { params });
    const body = response.data; // { message, data: { clubs: [] }, meta: { total, per_page, current_page } }
    const clubs: SystemClub[] = (body.data?.clubs ?? []).map(mapClub);
    const meta = body.meta;

    return {
      data: clubs,
      total: meta?.total ?? clubs.length,
      page: (meta?.current_page ?? 1) - 1,
      pageSize: meta?.per_page ?? clubs.length
    };
  },

  getClub: async (clubId: string): Promise<SystemClub & { contactEmail?: string; coverUrl?: string }> => {
    const response = await apiClient.get(`/clubs/${clubId}`);
    const c = response.data?.data ?? {};
    return {
      ...mapClub({ ...c, members_count: c.stats?.members_count ?? c.members_count ?? 0 }),
      contactEmail: c.contact_email ?? undefined,
      coverUrl: c.cover_url ?? undefined
    };
  },

  suspendClub: async (clubId: string): Promise<void> => {
    await apiClient.patch(`/admin/system/clubs/${clubId}/suspend`);
  },

  activateClub: async (clubId: string): Promise<void> => {
    await apiClient.patch(`/admin/system/clubs/${clubId}/activate`);
  },

  listClubRequests: async (filters?: ClubRequestFilters): Promise<PagedResult<ClubCreationRequest>> => {
    const params: Record<string, string | number | boolean> = {};
    if (filters?.status && filters.status !== 'all') params.status = filters.status;
    if (filters?.search) params.search = filters.search;
    if (filters?.hasNewOrg !== undefined) params.has_new_org = filters.hasNewOrg;
    if (filters?.page !== undefined) params.page = filters.page + 1;
    if (filters?.pageSize !== undefined) params.limit = filters.pageSize;

    const response = await apiClient.get('/admin/system/club-requests', { params });
    const body = response.data;
    const requests: ClubCreationRequest[] = (body.data?.requests ?? []).map(mapClubRequest);
    const meta = body.meta;

    return {
      data: requests,
      total: meta?.total ?? requests.length,
      page: (meta?.current_page ?? 1) - 1,
      pageSize: meta?.per_page ?? requests.length
    };
  },

  approveClubRequest: async (requestId: string): Promise<void> => {
    await apiClient.post(`/admin/system/club-requests/${requestId}/approve`);
  },

  rejectClubRequest: async (requestId: string, reason: string): Promise<void> => {
    await apiClient.post(`/admin/system/club-requests/${requestId}/reject`, { reason });
  },

  listOrganizations: async (): Promise<SystemOrganization[]> => {
    const response = await apiClient.get('/admin/system/organizations');
    const body = response.data;
    return (body.data?.organizations ?? []).map(mapOrganization);
  },

  approveOrganization: async (orgId: string): Promise<void> => {
    await apiClient.post(`/admin/system/organizations/${orgId}/approve`);
  },

  rejectOrganization: async (orgId: string): Promise<void> => {
    await apiClient.post(`/admin/system/organizations/${orgId}/reject`);
  }
};
