import { useMutation, useQueryClient } from '@tanstack/react-query';
import { hrTeamApi } from '../api/hrTeamApi';

export const useCreateInvite = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: hrTeamApi.createInvite,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hr-invites', 'sent'] });
    }
  });
};
