import { useMutation, useQueryClient } from '@tanstack/react-query';
import { hrTeamApi } from '../api/hrTeamApi';

export const useReactivateMember = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: hrTeamApi.reactivateMember,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hr-members', 'active'] });
    }
  });
};
