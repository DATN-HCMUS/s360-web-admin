import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminMasterDataApi } from '../api/adminMasterDataApi';
import { adminMasterDataKeys } from '../model/queryKeys';
import type {
  AdminCreateFunctionSkillInput,
  AdminFunctionSkillFilters,
  AdminUpdateFunctionSkillInput
} from '../model/types';

export const useFunctionSkillMappings = (filters?: AdminFunctionSkillFilters) => {
  return useQuery({
    queryKey: adminMasterDataKeys.functionSkills(filters),
    queryFn: () => adminMasterDataApi.listFunctionSkills(filters)
  });
};

export const useCreateFunctionSkillMapping = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: AdminCreateFunctionSkillInput) => adminMasterDataApi.createFunctionSkill(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminMasterDataKeys.mappingsRoot() });
    }
  });
};

export const useUpdateFunctionSkillMapping = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: AdminUpdateFunctionSkillInput) => adminMasterDataApi.updateFunctionSkill(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminMasterDataKeys.mappingsRoot() });
    }
  });
};

export const useDeleteFunctionSkillMapping = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (mappingId: string) => adminMasterDataApi.deleteFunctionSkill(mappingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminMasterDataKeys.mappingsRoot() });
    }
  });
};
