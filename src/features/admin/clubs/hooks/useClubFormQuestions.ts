import { useQuery } from '@tanstack/react-query';
import { adminClubApi } from '../api/adminClubApi';
import { adminClubKeys } from '../model/queryKeys';

export const useClubFormQuestions = (clubId: string) => {
  return useQuery({
    queryKey: adminClubKeys.formQuestions(clubId),
    queryFn: () => adminClubApi.getFormQuestions(clubId),
    enabled: !!clubId
  });
};
