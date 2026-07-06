/* eslint-disable @typescript-eslint/no-explicit-any */
import apiClient from 'shared/api/client';
import type {
  AdminCompetition,
  AdminTeam,
  CompetitionFilters,
  CompetitionStatus,
  CreateCompetitionInput,
  UpdateCompetitionInput,
  TeamFilters,
  TeamFormat,
  PagedResult
} from '../model/types';

// ─── Mappers ─────────────────────────────────────────────────────────────────

function mapCompetitionStatus(s: string): CompetitionStatus {
  if (s === 'registration_open') return 'registration';
  if (s === 'finished' || s === 'published') return 'completed';
  return s as CompetitionStatus;
}

function mapTeamFormat(s: string): TeamFormat {
  if (s === 'individual') return 'solo';
  return s as TeamFormat;
}

function mapCompetition(item: any): AdminCompetition {
  const teamCount = item.current_teams_count ?? 0;
  const pendingCount = item.pending_teams_count ?? 0;

  return {
    id: String(item.id),
    name: item.title ?? '',
    description: item.description ?? '',
    shortDescription: item.short_description ?? null,
    bannerUrl: item.banner_url ?? null,
    status: mapCompetitionStatus(item.status ?? 'draft'),
    startDate: item.start_datetime ? new Date(item.start_datetime).toISOString() : '',
    endDate: item.end_datetime ? new Date(item.end_datetime).toISOString() : '',
    registrationDeadline: item.registration_deadline ? new Date(item.registration_deadline).toISOString() : '',
    registrationStartDate: item.registration_start_date ? new Date(item.registration_start_date).toISOString() : null,
    submissionDeadline: item.submission_deadline ? new Date(item.submission_deadline).toISOString() : null,
    resultAnnouncementDate: item.result_announcement_date ? new Date(item.result_announcement_date).toISOString() : null,
    locationType: null,
    venue: item.venue ?? null,
    venueAddress: item.venue_address ?? null,
    meetingUrl: item.meeting_url ?? null,
    teamFormat: mapTeamFormat(item.team_format ?? 'team'),
    maxTeams: item.max_teams ?? null,
    maxTeamSize: item.max_team_size ?? 0,
    minTeamSize: item.min_team_size ?? 0,
    maxParticipants: item.max_participants ?? null,
    teamCount,
    approvedTeamCount: Math.max(0, teamCount - pendingCount),
    prizeDescription: item.prize_description ?? null,
    prizeTiers: item.prize_details ?? [],
    isFree: !item.registration_fee,
    registrationFee: item.registration_fee ?? null,
    requiresApproval: item.requires_approval ?? false,
    organizationId: null,
    organizationName: null,
    clubId: item.club_id ?? '',
    clubName: '',
    createdAt: item.created_at ? new Date(item.created_at).toISOString() : new Date().toISOString(),
    updatedAt: item.created_at ? new Date(item.created_at).toISOString() : new Date().toISOString()
  };
}

function mapTeam(item: any): AdminTeam {
  const members = item.team_leader_name
    ? [{ userId: '', fullName: item.team_leader_name, email: item.team_leader_email ?? '', avatarUrl: null, isCaptain: true }]
    : [];

  return {
    id: item.id,
    competitionId: String(item.competition_id ?? ''),
    name: item.team_name ?? '',
    status: item.status ?? 'pending',
    members,
    captainId: '',
    registeredAt: item.registered_at ? new Date(item.registered_at).toISOString() : new Date().toISOString(),
    reviewedAt: item.reviewed_at ? new Date(item.reviewed_at).toISOString() : null,
    rejectReason: item.reject_reason ?? null
  };
}

function buildCreatePayload(input: CreateCompetitionInput): Record<string, unknown> {
  return {
    organization_id: input.organizationId ?? '',
    title: input.name,
    description: input.description || undefined,
    start_datetime: input.startDate,
    end_datetime: input.endDate,
    registration_deadline: input.registrationDeadline,
    max_teams: input.maxTeams ?? undefined,
    max_team_size: input.maxTeamSize,
    min_team_size: input.minTeamSize,
    banner_url: input.bannerUrl ?? undefined,
    club_id: input.clubId ?? undefined,
    team_format: 'team', // default
    publish_mode: 'draft' // default
  };
}

// ─── API ─────────────────────────────────────────────────────────────────────

export const adminCompetitionApi = {
  listCompetitions: async (filters?: CompetitionFilters): Promise<PagedResult<AdminCompetition>> => {
    const params: Record<string, string | number> = {};
    if (filters?.status && filters.status !== 'all') {
      // reverse-map FE status → BE status
      const beStatus =
        filters.status === 'registration' ? 'registration_open' : filters.status === 'completed' ? 'finished' : filters.status;
      params.status = beStatus;
    }
    if (filters?.search) params.search = filters.search;
    if (filters?.clubId) params.club_id = filters.clubId;
    if (filters?.page !== undefined) params.page = filters.page + 1;
    if (filters?.pageSize !== undefined) params.limit = filters.pageSize;

    const response = await apiClient.get('/admin/competitions', { params });
    // BE returns: { message, data: { items: [], total, page, limit } }
    const payload = response.data?.data ?? {};
    const items: AdminCompetition[] = (payload.items ?? []).map(mapCompetition);

    return {
      data: items,
      total: payload.total ?? items.length,
      page: (payload.page ?? 1) - 1,
      pageSize: payload.limit ?? items.length
    };
  },

  // BE: GET /competitions/:id (public endpoint, ParseIntPipe — id is numeric)
  getCompetition: async (competitionId: string): Promise<AdminCompetition> => {
    const response = await apiClient.get(`/competitions/${competitionId}`);
    const d = response.data?.data ?? {};
    const tr = d.team_requirements ?? {};
    return {
      id: String(d.id ?? competitionId),
      name: d.title ?? '',
      description: d.description ?? '',
      shortDescription: d.short_description ?? null,
      bannerUrl: d.banner_url ?? null,
      status: mapCompetitionStatus(d.status ?? 'draft'),
      startDate: d.datetime?.start_datetime ? new Date(d.datetime.start_datetime).toISOString() : '',
      endDate: d.datetime?.end_datetime ? new Date(d.datetime.end_datetime).toISOString() : '',
      registrationDeadline: d.datetime?.registration_deadline ? new Date(d.datetime.registration_deadline).toISOString() : '',
      registrationStartDate: d.datetime?.registration_start_date ? new Date(d.datetime.registration_start_date).toISOString() : null,
      submissionDeadline: d.datetime?.submission_deadline ? new Date(d.datetime.submission_deadline).toISOString() : null,
      resultAnnouncementDate: d.datetime?.result_announcement_date ? new Date(d.datetime.result_announcement_date).toISOString() : null,
      locationType: null,
      venue: d.location?.venue ?? null,
      venueAddress: d.location?.venue_address ?? null,
      meetingUrl: d.location?.meeting_url ?? null,
      teamFormat: mapTeamFormat(tr.team_format ?? 'team'),
      maxTeams: tr.max_teams ?? null,
      maxTeamSize: tr.max_team_size ?? 0,
      minTeamSize: tr.min_team_size ?? 0,
      maxParticipants: tr.max_participants ?? null,
      teamCount: tr.current_teams_count ?? 0,
      approvedTeamCount: tr.current_teams_count ?? 0,
      prizeDescription: d.prizes?.description ?? null,
      prizeTiers: d.prizes?.tiers ?? [],
      isFree: !d.registration?.registration_fee,
      registrationFee: d.registration?.registration_fee ?? null,
      requiresApproval: d.registration?.requires_approval ?? false,
      organizationId: d.organization?.id ?? null,
      organizationName: d.organization?.name ?? null,
      clubId: '', // public endpoint doesn't expose club_id; form falls back to selectedClub
      clubName: d.organization?.name ?? '',
      createdAt: d.created_at ? new Date(d.created_at).toISOString() : new Date().toISOString(),
      updatedAt: d.created_at ? new Date(d.created_at).toISOString() : new Date().toISOString()
    };
  },

  createCompetition: async (input: CreateCompetitionInput): Promise<AdminCompetition> => {
    const response = await apiClient.post('/admin/competitions', buildCreatePayload(input));
    return mapCompetition(response.data?.data ?? {});
  },

  updateCompetition: async ({
    competitionId,
    input
  }: {
    competitionId: string;
    input: UpdateCompetitionInput;
  }): Promise<AdminCompetition> => {
    const payload: Record<string, unknown> = {};
    if (input.name !== undefined) payload.title = input.name;
    if (input.description !== undefined) payload.description = input.description;
    if (input.startDate !== undefined) payload.start_datetime = input.startDate;
    if (input.endDate !== undefined) payload.end_datetime = input.endDate;
    if (input.registrationDeadline !== undefined) payload.registration_deadline = input.registrationDeadline;
    if (input.maxTeams !== undefined) payload.max_teams = input.maxTeams;
    if (input.maxTeamSize !== undefined) payload.max_team_size = input.maxTeamSize;
    if (input.minTeamSize !== undefined) payload.min_team_size = input.minTeamSize;
    if (input.bannerUrl !== undefined) payload.banner_url = input.bannerUrl;

    const response = await apiClient.patch(`/admin/competitions/${competitionId}`, payload);
    return mapCompetition(response.data?.data ?? {});
  },

  deleteCompetition: async ({ competitionId }: { competitionId: string }): Promise<void> => {
    await apiClient.delete(`/admin/competitions/${competitionId}`);
  },

  listTeams: async (competitionId: string, filters?: TeamFilters): Promise<PagedResult<AdminTeam>> => {
    const params: Record<string, string | number> = {};
    if (filters?.status && filters.status !== 'all') params.status = filters.status;
    if (filters?.search) params.search = filters.search;
    if (filters?.page !== undefined) params.page = filters.page + 1;
    if (filters?.pageSize !== undefined) params.limit = filters.pageSize;

    const response = await apiClient.get(`/admin/competitions/${competitionId}/teams`, { params });
    const payload = response.data?.data ?? {};
    const items: AdminTeam[] = (payload.items ?? []).map(mapTeam);

    return {
      data: items,
      total: payload.total ?? items.length,
      page: (payload.page ?? 1) - 1,
      pageSize: payload.limit ?? items.length
    };
  },

  // BE path: POST /admin/competitions/:competitionId/teams/:teamId/approve
  approveTeam: async ({ competitionId, teamId }: { competitionId: string; teamId: string }): Promise<AdminTeam> => {
    const response = await apiClient.post(`/admin/competitions/${competitionId}/teams/${teamId}/approve`);
    return mapTeam(response.data?.data ?? {});
  },

  // BE path: POST /admin/competitions/:competitionId/teams/:teamId/reject
  rejectTeam: async ({ competitionId, teamId, reason }: { competitionId: string; teamId: string; reason?: string }): Promise<AdminTeam> => {
    const response = await apiClient.post(`/admin/competitions/${competitionId}/teams/${teamId}/reject`, { reason });
    return mapTeam(response.data?.data ?? {});
  }
};
