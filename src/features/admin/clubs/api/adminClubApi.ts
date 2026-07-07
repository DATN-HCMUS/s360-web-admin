/* eslint-disable @typescript-eslint/no-explicit-any */
import apiClient from 'shared/api/client';
import type { ClubCreationRequest, ClubRequestStatus } from 'features/admin/system/model/types';
import type {
  AdminClub,
  AdminClubDashboard,
  AdminMemberRequest,
  ClubMember,
  AdminClubSettings,
  AdminFormQuestion,
  Organization,
  CreateClubPayload,
  UpdateClubSettingsInput,
  UpdateFormQuestionsInput,
  MemberRequestFilters,
  PagedResult
} from '../model/types';

// ─── Mappers ─────────────────────────────────────────────────────────────────

function mapClub(item: any): AdminClub {
  return {
    id: item.id ?? '',
    name: item.name ?? '',
    description: item.description ?? null,
    logoUrl: item.logo_url ?? null,
    coverUrl: item.cover_url ?? null,
    privacyMode: item.privacy ?? 'public',
    approvalMode: item.require_admin_approval ? 'manual' : 'auto',
    memberCount: item.members_count ?? 0,
    pendingRequestCount: item.pending_requests_count ?? 0,
    postCount: item.post_count ?? 0,
    eventCount: item.event_count ?? 0,
    organizationId: item.organization_id ?? null,
    organizationName: item.organization_name ?? null,
    contactEmail: item.contact_email ?? null,
    tags: item.tags ?? [],
    createdAt: item.created_at ? new Date(item.created_at).toISOString() : new Date().toISOString(),
    updatedAt: item.updated_at ? new Date(item.updated_at).toISOString() : new Date().toISOString()
  };
}

function mapJoinRequest(item: any): AdminMemberRequest {
  return {
    id: item.id ?? '',
    clubId: item.club_id ?? '',
    userId: item.user_id ?? '',
    user: {
      id: item.user_id ?? item.user?.id ?? '',
      fullName: item.user_name ?? item.user?.full_name ?? item.user?.name ?? '',
      email: item.user_email ?? item.user?.email ?? '',
      avatarUrl: item.user_avatar_url ?? item.user?.avatar_url ?? item.user?.avatarUrl ?? null,
      university: item.user_university ?? item.user?.university ?? null
    },
    status: item.status ?? 'pending',
    answers: (item.application_data ?? []).map((a: any) => ({
      questionId: a.question_id ?? '',
      question: a.question_text ?? '',
      answer: Array.isArray(a.answer) ? a.answer.join(', ') : (a.answer ?? '')
    })),
    submittedAt: item.submitted_at ? new Date(item.submitted_at).toISOString() : new Date().toISOString(),
    reviewedAt: item.reviewed_at ? new Date(item.reviewed_at).toISOString() : null,
    reviewNote: item.rejection_reason ?? null
  };
}

function mapSettings(item: any): AdminClubSettings {
  return {
    clubId: item.club_id ?? '',
    privacyMode: item.privacy ?? 'public',
    approvalMode: item.require_admin_approval ? 'manual' : 'auto',
    requireAdminApproval: item.require_admin_approval ?? false,
    whoCanJoin: item.access_rules?.who_can_join ?? 'anyone',
    applicationFormEnabled: item.application_form?.is_enabled ?? false,
    allowMemberPosts: item.allow_member_posts ?? false,
    allowMemberEvents: item.allow_member_events ?? false,
    maxMembers: item.max_members ?? null
  };
}

function mapFormQuestion(item: any): AdminFormQuestion {
  return {
    id: item.id ?? '',
    clubId: item.club_id ?? '',
    order: item.order ?? 0,
    label: item.label ?? '',
    type: item.type ?? 'short_text',
    required: item.required ?? false,
    options: item.options ? item.options.map((o: any) => (typeof o === 'string' ? o : o.value)) : null,
    allowMultiple: item.allow_multiple ?? false
  };
}

function mapClubMember(item: any): ClubMember {
  const rawDate = item.joined_at ?? item.created_at;
  return {
    id: item.id ?? item.member_id ?? item.user_id ?? '',
    userId: item.user_id ?? item.id ?? '',
    user: {
      id: item.user_id ?? item.id ?? '',
      fullName: item.name ?? item.full_name ?? item.user_name ?? item.user?.full_name ?? item.user?.name ?? '',
      email: item.email ?? item.user_email ?? item.user?.email ?? '',
      avatarUrl: item.avatar_url ?? item.user_avatar_url ?? item.user?.avatar_url ?? null,
      university: item.major ?? item.university ?? item.user?.major ?? item.user?.university ?? null
    },
    role: item.role ?? 'member',
    joinedAt: rawDate ? new Date(rawDate).toISOString() : new Date().toISOString()
  };
}

function mapOrganization(item: any): Organization {
  return {
    id: item.id ?? '',
    name: item.name ?? '',
    description: item.description ?? null,
    contactEmail: item.contact_email ?? null,
    contactPhone: item.contact_phone ?? null,
    websiteUrl: item.website_url ?? null,
    address: item.address ?? null
  };
}

// ─── API ─────────────────────────────────────────────────────────────────────

export const adminClubApi = {
  // BE: GET /organizations?status=approved&limit=100
  listOrganizations: async (search?: string): Promise<Organization[]> => {
    const params: Record<string, string | number> = { status: 'active', limit: 100 };
    if (search) params.search = search;
    const response = await apiClient.get('/organizations', { params });
    const body = response.data;
    const items: any[] = body?.data?.organizations ?? body?.data ?? [];
    return Array.isArray(items) ? items.map(mapOrganization) : [];
  },

  // BE: POST /organizations
  createOrganization: async (input: Partial<Organization>): Promise<Organization> => {
    const payload = {
      name: input.name,
      description: input.description,
      contact_email: input.contactEmail,
      contact_phone: input.contactPhone,
      website_url: input.websiteUrl,
      address: input.address
    };
    const response = await apiClient.post('/organizations', payload);
    return mapOrganization(response.data?.data ?? {});
  },

  // BE: POST /club-requests
  createClub: async (input: CreateClubPayload): Promise<AdminClub> => {
    const payload: Record<string, unknown> = {
      club_name: input.name,
      club_privacy_mode: input.privacyMode ?? 'public',
      organization_id: input.organizationId
    };
    if (input.description) payload.club_description = input.description;
    if (input.tags?.length) payload.club_tags = input.tags;
    if (input.contactEmail) payload.club_contact_email = input.contactEmail;
    if (input.logoUrl) payload.club_logo_url = input.logoUrl;
    if (input.bannerUrl) payload.club_banner_url = input.bannerUrl;

    const response = await apiClient.post('/club-requests', payload);
    return mapClub(response.data?.data ?? {});
  },

  // BE: GET /clubs/managed → { data: { clubs: [] }, meta }
  listManagedClubs: async (): Promise<AdminClub[]> => {
    const response = await apiClient.get('/clubs/managed');
    const clubs: any[] = response.data?.data?.clubs ?? [];
    return clubs.map(mapClub);
  },

  // BE: GET /clubs/:club_id/admin/dashboard
  getDashboard: async (clubId: string): Promise<AdminClubDashboard> => {
    const response = await apiClient.get(`/clubs/${clubId}/admin/dashboard`);
    const d = response.data?.data ?? {};
    return {
      club: mapClub({ ...(d.club ?? {}), id: d.club?.id ?? clubId }),
      stats: {
        totalMembers: d.stats?.total_members ?? 0,
        pendingRequests: d.stats?.pending_applications ?? 0,
        totalPosts: d.quick_actions?.pending_posts ?? 0,
        totalEvents: d.quick_actions?.upcoming_events ?? 0
      },
      recentRequests: []
    };
  },

  // BE: GET /clubs/:club_id/settings
  getSettings: async (clubId: string): Promise<AdminClubSettings> => {
    const response = await apiClient.get(`/clubs/${clubId}/settings`);
    return mapSettings(response.data?.data ?? {});
  },

  // BE: PATCH /clubs/:club_id/settings
  updateSettings: async ({ clubId, input }: { clubId: string; input: UpdateClubSettingsInput }): Promise<AdminClubSettings> => {
    const payload: Record<string, unknown> = {};
    if (input.privacyMode !== undefined) payload.privacy = input.privacyMode;
    if (input.requireAdminApproval !== undefined) payload.require_admin_approval = input.requireAdminApproval;
    if (input.whoCanJoin !== undefined) payload.who_can_join = input.whoCanJoin;
    if (input.applicationFormEnabled !== undefined) payload.application_form_enabled = input.applicationFormEnabled;
    if (input.maxMembers !== undefined) payload.max_members = input.maxMembers;
    const response = await apiClient.patch(`/clubs/${clubId}/settings`, payload);
    return mapSettings(response.data?.data ?? {});
  },

  // BE: GET /clubs/:club_id/form-questions
  getFormQuestions: async (clubId: string): Promise<AdminFormQuestion[]> => {
    const response = await apiClient.get(`/clubs/${clubId}/form-questions`);
    const questions: any[] = response.data?.data?.questions ?? [];
    return questions.map((q) => mapFormQuestion({ ...q, club_id: clubId }));
  },

  // BE: PATCH /clubs/:club_id/form-questions (was PUT — BE uses PATCH)
  updateFormQuestions: async ({ clubId, input }: { clubId: string; input: UpdateFormQuestionsInput }): Promise<AdminFormQuestion[]> => {
    const payload = {
      action: input.action,
      questions: input.questions.map((q) => ({
        ...(q.id ? { id: q.id } : {}),
        order_no: q.order,
        label: q.label,
        type: q.type,
        required: q.required,
        options: q.options ? q.options.map((val, idx) => (typeof val === 'string' ? { value: val, order_no: idx + 1 } : val)) : null
      }))
    };
    const response = await apiClient.patch(`/clubs/${clubId}/form-questions`, payload);
    const questions: any[] = response.data?.data?.questions ?? [];
    return questions.map((q) => mapFormQuestion({ ...q, club_id: clubId }));
  },

  // BE: GET /clubs/:club_id/join-requests?status=pending&page=1&limit=20
  listMemberRequests: async (clubId: string, filters?: MemberRequestFilters): Promise<PagedResult<AdminMemberRequest>> => {
    const params: Record<string, string | number> = {};
    if (filters?.status && filters.status !== 'all') params.status = filters.status;
    if (filters?.page !== undefined) params.page = filters.page + 1; // FE 0-based → BE 1-based
    if (filters?.pageSize !== undefined) params.limit = filters.pageSize;

    const response = await apiClient.get(`/clubs/${clubId}/join-requests`, { params });
    const body = response.data;
    const requests: any[] = body?.data?.requests ?? [];
    const meta = body?.meta;

    return {
      data: requests.map(mapJoinRequest),
      total: meta?.total ?? requests.length,
      page: (meta?.current_page ?? 1) - 1,
      pageSize: meta?.per_page ?? requests.length
    };
  },

  // BE: GET /clubs/:club_id/members
  listClubMembers: async (clubId: string): Promise<ClubMember[]> => {
    const response = await apiClient.get(`/clubs/${clubId}/members`);
    const body = response.data;
    const items: any[] = body?.data?.members ?? body?.data ?? [];
    return items.map(mapClubMember);
  },

  // No BE endpoint for single join-request — return fallback
  getMemberRequest: async (_requestId: string): Promise<AdminMemberRequest> => {
    throw new Error('getMemberRequest: no backend endpoint available');
  },

  // BE: PATCH /clubs/:club_id/join-requests/:request_id/approve
  approveRequest: async ({ clubId, requestId }: { clubId: string; requestId: string }): Promise<AdminMemberRequest> => {
    const response = await apiClient.patch(`/clubs/${clubId}/join-requests/${requestId}/approve`);
    return mapJoinRequest(response.data?.data ?? { id: requestId, club_id: clubId, status: 'approved' });
  },

  // BE: PATCH /clubs/:club_id/join-requests/:request_id/reject
  rejectRequest: async ({
    clubId,
    requestId,
    reason
  }: {
    clubId: string;
    requestId: string;
    reason?: string;
  }): Promise<AdminMemberRequest> => {
    const response = await apiClient.patch(`/clubs/${clubId}/join-requests/${requestId}/reject`, { reason });
    return mapJoinRequest(response.data?.data ?? { id: requestId, club_id: clubId, status: 'rejected' });
  },

  // BE: GET /club-requests/my?status=&page=1&limit=20
  listMyClubRequests: async (filters?: {
    status?: ClubRequestStatus | 'all';
    page?: number;
    pageSize?: number;
  }): Promise<{ data: ClubCreationRequest[]; total: number; page: number; pageSize: number }> => {
    const params: Record<string, string | number> = {};
    if (filters?.status && filters.status !== 'all') params.status = filters.status;
    if (filters?.page !== undefined) params.page = filters.page + 1;
    if (filters?.pageSize !== undefined) params.limit = filters.pageSize;

    const response = await apiClient.get('/club-requests/my', { params });
    const body = response.data;
    const requests: any[] = body?.data?.requests ?? [];
    const meta = body?.meta;

    const mapped: ClubCreationRequest[] = requests.map((item) => ({
      id: item.id ?? '',
      submittedAt: item.created_at ? new Date(item.created_at).toISOString() : '',
      status: item.status ?? 'pending',
      rejectionReason: item.rejection_reason ?? undefined,
      reviewedAt: item.reviewed_at ? new Date(item.reviewed_at).toISOString() : undefined,
      reviewedBy: item.reviewed_by ?? undefined,
      reviewedByName: item.reviewed_by_name ?? item.reviewer?.full_name ?? undefined,
      requester: { id: '', fullName: '', email: '', avatarUrl: undefined },
      club: {
        name: item.club_name ?? '',
        description: item.club_description ?? '',
        tags: item.club_tags ?? [],
        logoUrl: item.club_logo_url ?? undefined,
        privacyMode: 'public' as const,
        contactEmail: undefined
      },
      organization: {
        id: undefined,
        name: item.organization_name ?? '',
        isNew: false,
        description: undefined,
        website: undefined
      }
    }));

    return {
      data: mapped,
      total: meta?.total ?? mapped.length,
      page: (meta?.current_page ?? 1) - 1,
      pageSize: meta?.per_page ?? mapped.length
    };
  }
};
