export type PostStatus = 'pending' | 'published' | 'declined';

export interface AdminPostAuthor {
  id: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
}

export interface AdminPost {
  id: string;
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
  tags: string[];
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
