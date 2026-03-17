import { useQuery } from '@tanstack/react-query';
import { hrScholarshipsApi } from '../api/scholarshipsApi';
import { hrScholarshipsKeys } from '../model/queryKeys';
import type { HrScholarshipListParams } from '../model/types';

export const useScholarshipsQuery = (params: HrScholarshipListParams = {}) => {
  return useQuery({
    queryKey: hrScholarshipsKeys.list(params),
    queryFn: () => hrScholarshipsApi.getList(params),
    staleTime: 60 * 1000
  });
};

