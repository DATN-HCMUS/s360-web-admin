/* eslint-disable @typescript-eslint/no-explicit-any */
import apiClient from 'shared/api/client';
import type { AdminPost, CreateEventPostInput, PagedResult, PostFilters } from '../model/types';

// ─── Mapper ──────────────────────────────────────────────────────────────────

function mapPost(item: any): AdminPost {
  const meta = item.meta?.event ?? item.event_metadata ?? null;
  return {
    id: item.id ?? '',
    type: item.type ?? 'post',
    title: item.title ?? '',
    content: item.content ?? '',
    thumbnailUrl:
      item.thumbnail_url ?? meta?.banner_url ?? (typeof item.images?.[0] === 'string' ? item.images?.[0] : item.images?.[0]?.url) ?? null,
    status: item.status ?? 'pending',
    author: {
      id: item.author?.id ?? item.author_id ?? '',
      fullName: item.author?.full_name ?? item.author?.name ?? '',
      email: item.author?.email ?? '',
      avatarUrl: item.author?.avatar_url ?? null
    },
    clubId: item.club_id ?? '',
    clubName: item.club_name ?? '',
    submittedAt: item.created_at ? new Date(item.created_at).toISOString() : new Date().toISOString(),
    reviewedAt: item.reviewed_at ? new Date(item.reviewed_at).toISOString() : null,
    declineReason: item.decline_reason ?? item.decline_reasons?.[0] ?? null,
    declineReasons: item.decline_reasons ?? [],
    declineNote: item.decline_note ?? null,
    tags: item.tags ?? item.badges?.map((b: any) => b.code ?? b.name) ?? [],
    attachments: (item.attachments ?? []).map((a: any) => (typeof a === 'string' ? a : (a.url ?? ''))).filter(Boolean),
    pinned: item.is_pinned ?? item.pinned ?? false,
    visibility: item.visibility ?? 'public',
    allowComments: item.allow_comments ?? true,
    stats: item.stats
      ? {
          likesCount: item.stats.likes_count ?? 0,
          commentsCount: item.stats.comments_count ?? 0,
          viewsCount: item.stats.views_count ?? 0,
          sharesCount: item.stats.shares_count ?? 0
        }
      : undefined,
    eventMetadata: meta
      ? {
          startTime: meta.start_datetime ?? meta.start_time ?? '',
          endTime: meta.end_datetime ?? meta.end_time ?? '',
          location: meta.location ?? null,
          onlinePlatform: meta.online_platform ?? null,
          externalRegistrationLink: meta.registration_url ?? meta.external_registration_link ?? null,
          bannerUrl: meta.banner_url ?? null
        }
      : null
  };
}

// ─── API ─────────────────────────────────────────────────────────────────────

export const adminPostApi = {
  // Without clubId → GET /club-manager/posts  (all clubs the JWT-user manages)
  // With    clubId → GET /clubs/:clubId/posts  (specific club tab inside ClubManagementPage)
  listPosts: async (filters?: PostFilters): Promise<PagedResult<AdminPost>> => {
    const params: Record<string, string | number> = {};
    if (filters?.status && filters.status !== 'all') params.status = filters.status;
    if (filters?.search) params.search = filters.search;
    if (filters?.page !== undefined) params.page = filters.page + 1; // FE 0-based → BE 1-based
    if (filters?.pageSize !== undefined) params.limit = filters.pageSize;

    const url = filters?.clubId ? `/clubs/${filters.clubId}/posts` : '/club-manager/posts';
    const response = await apiClient.get(url, { params });
    const body = response.data;
    const items: any[] = body?.data?.posts ?? body?.data ?? [];
    const meta = body?.meta;

    return {
      data: (Array.isArray(items) ? items : []).map(mapPost),
      total: meta?.total ?? items.length,
      page: (meta?.current_page ?? 1) - 1,
      pageSize: meta?.per_page ?? items.length
    };
  },

  // BE: GET /posts/:post_id
  getPost: async (postId: string): Promise<AdminPost> => {
    const response = await apiClient.get(`/posts/${postId}`);
    return mapPost(response.data?.data ?? {});
  },

  // BE: POST /clubs/:club_id/posts (with type='event')
  createEventPost: async (input: CreateEventPostInput): Promise<AdminPost> => {
    const payload = {
      title: input.title,
      content: input.content,
      type: 'event',
      category: 'Event',
      pinned: input.pinned ?? true,
      images: input.images ?? [],
      attachments: input.attachments ?? [],
      event_metadata: {
        start_time: input.startDateTime,
        end_time: input.endDateTime,
        location: input.location ?? null,
        online_platform: input.onlinePlatform ?? null,
        external_registration_link: input.registrationUrl
      }
    };
    const response = await apiClient.post(`/clubs/${input.clubId}/posts`, payload);
    return mapPost(response.data?.data ?? {});
  },

  // BE: POST /clubs/:club_id/posts/:post_id/approve
  approvePost: async ({ clubId, postId }: { clubId: string; postId: string }): Promise<AdminPost> => {
    const response = await apiClient.post(`/clubs/${clubId}/posts/${postId}/approve`);
    return mapPost(response.data?.data ?? { id: postId, status: 'published' });
  },

  // BE: POST /clubs/:club_id/posts/:post_id/decline
  // BE expects { reasons: string[], note: string } — NOT { reason: string }
  declinePost: async ({ clubId, postId, reason }: { clubId: string; postId: string; reason: string }): Promise<AdminPost> => {
    const response = await apiClient.post(`/clubs/${clubId}/posts/${postId}/decline`, {
      reasons: ['other'],
      note: reason
    });
    return mapPost(response.data?.data ?? { id: postId, status: 'declined' });
  }
};
