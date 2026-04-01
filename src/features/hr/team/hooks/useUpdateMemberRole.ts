import { useMutation } from '@tanstack/react-query';
import { hrTeamApi } from '../api/hrTeamApi';

export const useUpdateMemberRole = () => {
  return useMutation({
    mutationFn: hrTeamApi.updateMemberRole
  });
};
