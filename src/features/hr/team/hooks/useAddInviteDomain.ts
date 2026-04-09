import { useMutation, useQueryClient } from '@tanstack/react-query';
import { hrTeamApi } from '../api/hrTeamApi';

export const useAddInviteDomain = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: hrTeamApi.addInviteDomain,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hr-invites', 'domains'] });
    }
  });
};
