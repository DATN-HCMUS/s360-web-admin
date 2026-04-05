import { useMutation, useQueryClient } from '@tanstack/react-query';
import { hrTeamApi } from '../api/hrTeamApi';

export const useApproveMember = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: hrTeamApi.approveMember,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hr-members', 'pending'] });
    }
  });
};
