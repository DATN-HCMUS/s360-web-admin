import { useMutation } from '@tanstack/react-query';
import { sourcingApi } from '../api/sourcingApi';
import type { SourcingSearchParams } from '../model/types';

export const useSourcingSearch = () => {
  return useMutation({
    mutationFn: (params: SourcingSearchParams) => sourcingApi.search(params)
  });
};

export const useRevealContact = () => {
  return useMutation({
    mutationFn: (userId: string) => sourcingApi.revealContact(userId)
  });
};
