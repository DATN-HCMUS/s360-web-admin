import { useQuery } from '@tanstack/react-query';
import { companyApi } from '../api/companyApi';
import { companyKeys } from '../model/queryKeys';

export const useJobIndustriesQuery = () =>
  useQuery({
    queryKey: companyKeys.industries(),
    queryFn: companyApi.getJobIndustries,
    staleTime: 10 * 60 * 1000
  });

