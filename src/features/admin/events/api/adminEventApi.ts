import apiClient from 'shared/api/client';
import { mockEventApi } from './__mocks__';
import type { AdminEvent, CreateEventInput, UpdateEventInput, EventFilters, PagedResult } from '../model/types';

const IS_DEV = import.meta.env.DEV;

export const adminEventApi = {
  listEvents: async (filters?: EventFilters): Promise<PagedResult<AdminEvent>> => {
    if (IS_DEV) return mockEventApi.listEvents(filters);
    const params: Record<string, string | number> = {};
    if (filters?.status && filters.status !== 'all') params.status = filters.status;
    if (filters?.search) params.search = filters.search;
    if (filters?.clubId) params.clubId = filters.clubId;
    if (filters?.page !== undefined) params.page = filters.page;
    if (filters?.pageSize !== undefined) params.pageSize = filters.pageSize;

    const { data } = await apiClient.get<PagedResult<AdminEvent>>('/admin/events', { params });
    return data;
  },

  getEvent: async (eventId: string): Promise<AdminEvent> => {
    if (IS_DEV) return mockEventApi.getEvent(eventId);
    const { data } = await apiClient.get<AdminEvent>(`/admin/events/${eventId}`);
    return data;
  },

  createEvent: async (input: CreateEventInput): Promise<AdminEvent> => {
    if (IS_DEV) return mockEventApi.createEvent(input);
    const { data } = await apiClient.post<AdminEvent>('/admin/events', input);
    return data;
  },

  updateEvent: async ({ eventId, input }: { eventId: string; input: UpdateEventInput }): Promise<AdminEvent> => {
    if (IS_DEV) return mockEventApi.updateEvent({ eventId, input });
    const { data } = await apiClient.patch<AdminEvent>(`/admin/events/${eventId}`, input);
    return data;
  },

  deleteEvent: async ({ eventId }: { eventId: string }): Promise<void> => {
    if (IS_DEV) return mockEventApi.deleteEvent({ eventId });
    await apiClient.delete(`/admin/events/${eventId}`);
  }
};
