import { useQuery } from '@tanstack/react-query';
import { onboardingApi } from '../api/onboardingApi';
import { onboardingKeys } from '../model/queryKeys';

export const useOnboardingCompanies = (search: string) => {
  return useQuery({
    queryKey: onboardingKeys.companies(search),
    queryFn: () => onboardingApi.getCompanies(search),
    staleTime: 60 * 1000,
    placeholderData: (prev) => prev
  });
};

