import { useQuery } from '@tanstack/react-query';
import { adminCompanyApi } from '../api/adminCompanyApi';
import { adminCompanyKeys } from '../model/queryKeys';

export const usePendingCompanies = (params?: {
  page?: number;
  limit?: number;
  status?: string;
  context?: string;
  sortBy?: string;
  search?: string;
}) => {
  return useQuery({
    queryKey: [...adminCompanyKeys.pending(), params],
    queryFn: () => adminCompanyApi.listPending(params)
  });
};
