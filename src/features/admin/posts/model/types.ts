export type PostStatus = 'pending' | 'published' | 'declined';

export interface AdminPostAuthor {
  id: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
}

export interface AdminPost {
  id: string;
  type?: 'post' | 'event';
  title: string;
  content: string;
  thumbnailUrl: string | null;
  status: PostStatus;
  author: AdminPostAuthor;
  clubId: string;
  clubName: string;
  submittedAt: string;
  reviewedAt: string | null;
  declineReason: string | null;
  declineReasons?: string[];
  declineNote?: string | null;
  tags: string[];
  attachments?: string[];
  pinned?: boolean;
  visibility?: 'public' | 'members_only' | 'admins_only';
  allowComments?: boolean;
  stats?: {
    likesCount: number;
    commentsCount: number;
    viewsCount: number;
    sharesCount: number;
  };
  eventMetadata?: {
    startTime: string;
    endTime: string;
    location?: string | null;
    onlinePlatform?: string | null;
    externalRegistrationLink?: string | null;
    bannerUrl?: string | null;
  } | null;
}

export interface CreateEventPostInput {
  clubId: string;
  clubName?: string;
  title: string;
  content: string;
  startDateTime: string;
  endDateTime: string;
  location?: string;
  onlinePlatform?: string;
  registrationUrl: string;
  attachments?: string[];
  images?: string[];
  pinned?: boolean;
}

export interface PostFilters {
  status?: PostStatus | 'all';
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

export interface DeclinePostInput {
  postId: string;
  reason: string;
}
