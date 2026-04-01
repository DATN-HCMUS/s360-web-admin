import { useMutation, useQueryClient } from '@tanstack/react-query';
import { onboardingApi } from '../api/onboardingApi';
import { onboardingKeys } from '../model/queryKeys';

export const useSubmitCompanyReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: onboardingApi.submitForReview,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: onboardingKeys.status() });
      queryClient.invalidateQueries({ queryKey: onboardingKeys.reviewHistory() });
    }
  });
};
