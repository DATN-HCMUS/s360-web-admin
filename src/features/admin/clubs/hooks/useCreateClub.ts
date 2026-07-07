import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminClubApi } from '../api/adminClubApi';
import { clubQueryKeys } from '../model/queryKeys';

export function useCreateClub() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: adminClubApi.createClub,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clubQueryKeys.managedClubs });
    }
  });
}
