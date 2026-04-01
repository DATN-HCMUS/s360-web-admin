import { useQuery } from '@tanstack/react-query';
import { onboardingApi } from '../api/onboardingApi';
import { onboardingKeys } from '../model/queryKeys';

export const useReviewHistory = (enabled = true) => {
  return useQuery({
    queryKey: onboardingKeys.reviewHistory(),
    queryFn: onboardingApi.getReviewHistory,
    enabled
  });
};
