import { useQuery } from '@tanstack/react-query';
import { adminCompanyApi } from '../api/adminCompanyApi';
import { adminCompanyKeys } from '../model/queryKeys';

export const usePendingCompanies = () => {
  return useQuery({
    queryKey: adminCompanyKeys.pending(),
    queryFn: adminCompanyApi.listPending
  });
};
