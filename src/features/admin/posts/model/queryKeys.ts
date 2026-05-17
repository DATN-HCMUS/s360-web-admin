import type { PostFilters } from './types';

export const adminPostKeys = {
  all: ['admin', 'posts'] as const,
  lists: (filters?: PostFilters) => [...adminPostKeys.all, 'list', filters ?? {}] as const,
  detail: (postId: string) => [...adminPostKeys.all, 'detail', postId] as const
};
