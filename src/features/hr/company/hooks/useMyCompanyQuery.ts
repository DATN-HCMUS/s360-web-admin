import { useQuery } from '@tanstack/react-query';
import { companyApi } from '../api/companyApi';
import { companyKeys } from '../model/queryKeys';

export const useMyCompanyQuery = (enabled = true) =>
  useQuery({
    queryKey: companyKeys.myCompany(),
    queryFn: companyApi.getMyCompany,
    enabled,
    retry: 1,
    staleTime: 0,
    refetchOnMount: 'always'
  });
