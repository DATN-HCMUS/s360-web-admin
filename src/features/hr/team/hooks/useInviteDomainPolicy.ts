import { useQuery } from '@tanstack/react-query';
import { hrTeamApi } from '../api/hrTeamApi';

export const useInviteDomainPolicy = (enabled: boolean = true) => {
  return useQuery({
    queryKey: ['hr-invites', 'domains'],
    queryFn: hrTeamApi.getInviteDomainPolicy,
    enabled
  });
};
