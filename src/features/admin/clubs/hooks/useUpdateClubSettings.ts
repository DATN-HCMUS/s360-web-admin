import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminClubApi } from '../api/adminClubApi';
import { adminClubKeys } from '../model/queryKeys';

export const useUpdateClubSettings = (clubId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: adminClubApi.updateSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminClubKeys.settings(clubId) });
    }
  });
};
