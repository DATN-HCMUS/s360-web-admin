import { useMutation, useQueryClient } from '@tanstack/react-query';
import { hrTeamApi } from '../api/hrTeamApi';

export const useDeactivateMember = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: hrTeamApi.deactivateMember,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hr-members', 'active'] });
    }
  });
};
