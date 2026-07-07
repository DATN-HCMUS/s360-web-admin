import { useQuery } from '@tanstack/react-query';
import { hrTeamApi } from '../api/hrTeamApi';

export const useInvites = (enabled: boolean = true) => {
  return useQuery({
    queryKey: ['hr-invites', 'sent'],
    queryFn: hrTeamApi.listInvites,
    enabled
  });
};
