import { useQuery } from '@tanstack/react-query';
import { hrTeamApi } from '../api/hrTeamApi';

export const usePendingMembers = () => {
  return useQuery({
    queryKey: ['hr-members', 'pending'],
    queryFn: hrTeamApi.listPendingMembers
  });
};
