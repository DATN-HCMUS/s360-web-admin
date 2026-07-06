/* eslint-disable @typescript-eslint/no-explicit-any */
import apiClient from 'shared/api/client';
import type { AdminEvent, CreateEventInput, UpdateEventInput, EventFilters, PagedResult } from '../model/types';

// ─── Mappers ─────────────────────────────────────────────────────────────────

function mapEvent(item: any): AdminEvent {
  return {
    id: String(item.id),
    title: item.title ?? '',
    description: item.description ?? '',
    bannerUrl: item.banner_url ?? null,
    status: item.status ?? 'draft',
    type: item.event_types?.[0]?.code ?? 'other',
    locationType: item.meeting_url ? 'online' : 'offline',
    location: item.venue ?? null,
    onlineUrl: item.meeting_url ?? null,
    startAt: item.start_datetime ? new Date(item.start_datetime).toISOString() : '',
    endAt: item.end_datetime ? new Date(item.end_datetime).toISOString() : '',
    maxParticipants: item.max_participants ?? null,
    registeredCount: item.current_participants_count ?? 0,
    clubId: item.club_id ?? '',
    clubName: '',
    createdAt: item.created_at ? new Date(item.created_at).toISOString() : new Date().toISOString(),
    updatedAt: item.created_at ? new Date(item.created_at).toISOString() : new Date().toISOString()
  };
}

function buildCreatePayload(input: CreateEventInput): Record<string, unknown> {
  return {
    title: input.title,
    description: input.description,
    start_datetime: input.startAt,
    end_datetime: input.endAt,
    venue: input.locationType !== 'online' ? (input.location ?? undefined) : undefined,
    meeting_url: input.locationType !== 'offline' ? (input.onlineUrl ?? undefined) : undefined,
    max_participants: input.maxParticipants ?? undefined,
    banner_url: input.bannerUrl ?? undefined,
    club_id: input.clubId ?? undefined,
    publish_mode: 'draft' // default
  };
}

// ─── API ─────────────────────────────────────────────────────────────────────

export const adminEventApi = {
  listEvents: async (filters?: EventFilters): Promise<PagedResult<AdminEvent>> => {
    const params: Record<string, string | number> = {};
    if (filters?.status && filters.status !== 'all') params.status = filters.status;
    if (filters?.search) params.search = filters.search;
    if (filters?.clubId) params.club_id = filters.clubId;
    if (filters?.page !== undefined) params.page = filters.page + 1; // BE is 1-based
    if (filters?.pageSize !== undefined) params.limit = filters.pageSize;

    const response = await apiClient.get('/admin/events', { params });
    // BE returns: { message, data: { items: [], total, page, limit } }
    const payload = response.data?.data ?? {};
    const items: AdminEvent[] = (payload.items ?? []).map(mapEvent);

    return {
      data: items,
      total: payload.total ?? items.length,
      page: (payload.page ?? 1) - 1,
      pageSize: payload.limit ?? items.length
    };
  },

  // BE: GET /events/:id (public endpoint, ParseIntPipe — id is numeric)
  getEvent: async (eventId: string): Promise<AdminEvent> => {
    const response = await apiClient.get(`/events/${eventId}`);
    const d = response.data?.data ?? {};
    return {
      id: String(d.id ?? eventId),
      title: d.title ?? '',
      description: d.description ?? '',
      bannerUrl: d.banner_url ?? null,
      status: d.status ?? 'draft',
      type: d.event_types?.[0]?.code ?? 'other',
      locationType: d.location?.meeting_url ? 'online' : 'offline',
      location: d.location?.venue ?? null,
      onlineUrl: d.location?.meeting_url ?? null,
      startAt: d.datetime?.start_datetime ? new Date(d.datetime.start_datetime).toISOString() : '',
      endAt: d.datetime?.end_datetime ? new Date(d.datetime.end_datetime).toISOString() : '',
      maxParticipants: d.registration?.max_participants ?? null,
      registeredCount: d.registration?.current_participants_count ?? 0,
      clubId: '', // public endpoint doesn't expose club_id; form falls back to clubs[0]
      clubName: d.organization?.name ?? '',
      createdAt: d.created_at ? new Date(d.created_at).toISOString() : new Date().toISOString(),
      updatedAt: d.created_at ? new Date(d.created_at).toISOString() : new Date().toISOString()
    };
  },

  createEvent: async (input: CreateEventInput): Promise<AdminEvent> => {
    const response = await apiClient.post('/admin/events', buildCreatePayload(input));
    return mapEvent(response.data?.data ?? {});
  },

  updateEvent: async ({ eventId, input }: { eventId: string; input: UpdateEventInput }): Promise<AdminEvent> => {
    const payload: Record<string, unknown> = {};
    if (input.title !== undefined) payload.title = input.title;
    if (input.description !== undefined) payload.description = input.description;
    if (input.startAt !== undefined) payload.start_datetime = input.startAt;
    if (input.endAt !== undefined) payload.end_datetime = input.endAt;
    if (input.location !== undefined) payload.venue = input.location;
    if (input.onlineUrl !== undefined) payload.meeting_url = input.onlineUrl;
    if (input.maxParticipants !== undefined) payload.max_participants = input.maxParticipants;
    if (input.bannerUrl !== undefined) payload.banner_url = input.bannerUrl;

    const response = await apiClient.patch(`/admin/events/${eventId}`, payload);
    return mapEvent(response.data?.data ?? {});
  },

  deleteEvent: async ({ eventId }: { eventId: string }): Promise<void> => {
    await apiClient.delete(`/admin/events/${eventId}`);
  }
};
