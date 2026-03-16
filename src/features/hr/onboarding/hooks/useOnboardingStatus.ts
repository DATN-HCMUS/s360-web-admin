import { useQuery } from '@tanstack/react-query';
import { onboardingApi } from '../api/onboardingApi';
import { onboardingKeys } from '../model/queryKeys';

export const useOnboardingStatus = () => {
  return useQuery({
    queryKey: onboardingKeys.status(),
    queryFn: onboardingApi.getStatus
  });
};

