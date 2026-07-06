import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminClubApi } from '../api/adminClubApi';
import { adminClubKeys } from '../model/queryKeys';

export const useUpdateFormQuestions = (clubId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: adminClubApi.updateFormQuestions,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminClubKeys.formQuestions(clubId) });
    }
  });
};
