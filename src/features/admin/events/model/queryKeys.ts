import type { EventFilters } from './types';

export const adminEventKeys = {
  all: ['admin', 'events'] as const,
  lists: (filters?: EventFilters) => [...adminEventKeys.all, 'list', filters ?? {}] as const,
  detail: (eventId: string) => [...adminEventKeys.all, 'detail', eventId] as const
};
