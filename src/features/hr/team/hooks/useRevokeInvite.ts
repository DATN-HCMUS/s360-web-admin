import { useMutation } from '@tanstack/react-query';
import { hrTeamApi } from '../api/hrTeamApi';

export const useRevokeInvite = () => {
  return useMutation({
    mutationFn: hrTeamApi.revokeInvite
  });
};
