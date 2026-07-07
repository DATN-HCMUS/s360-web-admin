import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminMasterDataApi } from '../api/adminMasterDataApi';
import { adminMasterDataKeys } from '../model/queryKeys';
import type { AdminCreateIndustryFunctionInput, AdminIndustryFunctionFilters } from '../model/types';

export const useIndustryFunctionMappings = (filters?: AdminIndustryFunctionFilters) => {
  return useQuery({
    queryKey: adminMasterDataKeys.industryFunctions(filters),
    queryFn: () => adminMasterDataApi.listIndustryFunctions(filters)
  });
};

export const useCreateIndustryFunctionMapping = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: AdminCreateIndustryFunctionInput) => adminMasterDataApi.createIndustryFunction(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminMasterDataKeys.mappingsRoot() });
    }
  });
};

export const useDeleteIndustryFunctionMapping = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (mappingId: string) => adminMasterDataApi.deleteIndustryFunction(mappingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminMasterDataKeys.mappingsRoot() });
    }
  });
};
