import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminCompetitionApi } from '../api/adminCompetitionApi';
import { adminCompetitionKeys } from '../model/queryKeys';

export const useCreateCompetition = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: adminCompetitionApi.createCompetition,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminCompetitionKeys.all });
    }
  });
};

export const useUpdateCompetition = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: adminCompetitionApi.updateCompetition,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: adminCompetitionKeys.all });
      queryClient.setQueryData(adminCompetitionKeys.detail(data.id), data);
    }
  });
};

export const useDeleteCompetition = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: adminCompetitionApi.deleteCompetition,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminCompetitionKeys.all });
    }
  });
};
