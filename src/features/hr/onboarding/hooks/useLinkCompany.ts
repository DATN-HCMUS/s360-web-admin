import { useMutation, useQueryClient } from '@tanstack/react-query';
import { onboardingApi } from '../api/onboardingApi';
import { onboardingKeys } from '../model/queryKeys';

export const useLinkCompany = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: onboardingApi.linkCompany,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: onboardingKeys.status() });
    }
  });
};

