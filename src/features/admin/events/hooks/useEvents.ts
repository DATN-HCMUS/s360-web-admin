import { useQuery } from '@tanstack/react-query';
import { adminEventApi } from '../api/adminEventApi';
import { adminEventKeys } from '../model/queryKeys';
import type { EventFilters } from '../model/types';

export const useEvents = (filters?: EventFilters) => {
  return useQuery({
    queryKey: adminEventKeys.lists(filters),
    queryFn: () => adminEventApi.listEvents(filters)
  });
};

export const useEvent = (eventId: string) => {
  return useQuery({
    queryKey: adminEventKeys.detail(eventId),
    queryFn: () => adminEventApi.getEvent(eventId),
    enabled: !!eventId
  });
};
