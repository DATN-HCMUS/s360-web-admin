import { useMutation, useQueryClient } from '@tanstack/react-query';
import { hrTeamApi } from '../api/hrTeamApi';

export const useRemoveInviteDomain = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: hrTeamApi.removeInviteDomain,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hr-invites', 'domains'] });
    }
  });
};
