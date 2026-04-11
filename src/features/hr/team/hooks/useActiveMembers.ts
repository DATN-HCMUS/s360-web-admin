import { useQuery } from '@tanstack/react-query';
import { hrTeamApi } from '../api/hrTeamApi';

export const useActiveMembers = () => {
  return useQuery({
    queryKey: ['hr-members', 'active'],
    queryFn: hrTeamApi.listActiveMembers
  });
};
