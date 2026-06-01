import apiClient from 'shared/api/client';
import { mockPostApi } from './__mocks__';
import type { AdminPost, CreateEventPostInput, DeclinePostInput, PagedResult, PostFilters } from '../model/types';

const IS_DEV = import.meta.env.DEV;

export const adminPostApi = {
  listPosts: async (filters?: PostFilters): Promise<PagedResult<AdminPost>> => {
    if (IS_DEV) return mockPostApi.listPosts(filters);
    const params: Record<string, string | number> = {};
    if (filters?.status && filters.status !== 'all') params.status = filters.status;
    if (filters?.search) params.search = filters.search;
    if (filters?.clubId) params.clubId = filters.clubId;
    if (filters?.page !== undefined) params.page = filters.page;
    if (filters?.pageSize !== undefined) params.pageSize = filters.pageSize;

    const { data } = await apiClient.get<PagedResult<AdminPost>>('/admin/posts', { params });
    return data;
  },

  getPost: async (postId: string): Promise<AdminPost> => {
    if (IS_DEV) return mockPostApi.getPost(postId);
    const { data } = await apiClient.get<AdminPost>(`/admin/posts/${postId}`);
    return data;
  },

  createEventPost: async (input: CreateEventPostInput): Promise<AdminPost> => {
    if (IS_DEV) return mockPostApi.createEventPost(input);
    const { data } = await apiClient.post<AdminPost>('/admin/posts/event', {
      ...input,
      type: 'event',
      category: 'Event',
      pinned: input.pinned ?? true
    });
    return data;
  },

  approvePost: async ({ postId }: { postId: string }): Promise<AdminPost> => {
    if (IS_DEV) return mockPostApi.approvePost({ postId });
    const { data } = await apiClient.post<AdminPost>(`/admin/posts/${postId}/approve`);
    return data;
  },

  declinePost: async ({ postId, reason }: DeclinePostInput): Promise<AdminPost> => {
    if (IS_DEV) return mockPostApi.declinePost({ postId, reason });
    const { data } = await apiClient.post<AdminPost>(`/admin/posts/${postId}/decline`, { reason });
    return data;
  }
};
