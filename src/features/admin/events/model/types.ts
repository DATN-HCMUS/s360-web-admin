export type EventStatus = 'draft' | 'upcoming' | 'ongoing' | 'past' | 'cancelled';
export type EventLocationType = 'online' | 'offline' | 'hybrid';
export type EventType = 'workshop' | 'seminar' | 'competition' | 'networking' | 'social' | 'other';

export interface AdminEvent {
  id: string;
  title: string;
  description: string;
  bannerUrl: string | null;
  status: EventStatus;
  type: EventType;
  locationType: EventLocationType;
  location: string | null;
  onlineUrl: string | null;
  startAt: string;
  endAt: string;
  maxParticipants: number | null;
  registeredCount: number;
  clubId: string;
  clubName: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEventInput {
  title: string;
  description: string;
  type: EventType;
  locationType: EventLocationType;
  location?: string;
  onlineUrl?: string;
  startAt: string;
  endAt: string;
  maxParticipants?: number;
  bannerUrl?: string;
  clubId: string;
}

export type UpdateEventInput = Partial<Omit<CreateEventInput, 'clubId'>>;

export interface EventFilters {
  status?: EventStatus | 'all';
  search?: string;
  clubId?: string;
  page?: number;
  pageSize?: number;
}

export interface PagedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}
