import { useMutation, useQueryClient } from '@tanstack/react-query';
import { hrTeamApi } from '../api/hrTeamApi';

export const useRevokeInvite = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: hrTeamApi.revokeInvite,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hr-invites', 'sent'] });
    }
  });
};
