import { useMutation, useQueryClient } from '@tanstack/react-query';
import { hrTeamApi } from '../api/hrTeamApi';

export const useUpdateMemberRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: hrTeamApi.updateMemberRole,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hr-members', 'active'] });
      queryClient.invalidateQueries({ queryKey: ['hr-members', 'pending'] });
    }
  });
};
