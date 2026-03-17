import { useQuery } from '@tanstack/react-query';
import { companyApi } from '../api/companyApi';
import { companyKeys } from '../model/queryKeys';

export const useMyCompanyQuery = () =>
  useQuery({
    queryKey: companyKeys.myCompany(),
    queryFn: companyApi.getMyCompany,
    retry: 1,
    staleTime: 5 * 60 * 1000
  });

