import { useQuery } from '@tanstack/react-query';
import { adminPostApi } from '../api/adminPostApi';
import { adminPostKeys } from '../model/queryKeys';
import type { PostFilters } from '../model/types';

export const usePosts = (filters?: PostFilters) => {
  return useQuery({
    queryKey: adminPostKeys.lists(filters),
    queryFn: () => adminPostApi.listPosts(filters),
    staleTime: 0,
    refetchOnMount: 'always'
  });
};

export const usePost = (postId: string) => {
  return useQuery({
    queryKey: adminPostKeys.detail(postId),
    queryFn: () => adminPostApi.getPost(postId),
    enabled: !!postId
  });
};
