import { useMutation } from '@tanstack/react-query';
import { hrTeamApi } from '../api/hrTeamApi';

export const useRemoveMember = () => {
  return useMutation({
    mutationFn: hrTeamApi.removeMember
  });
};
