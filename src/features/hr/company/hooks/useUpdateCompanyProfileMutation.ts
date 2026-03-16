import { useMutation, useQueryClient } from '@tanstack/react-query';
import { companyApi } from '../api/companyApi';
import { companyKeys } from '../model/queryKeys';
import type { UpdateCompanyProfileDto } from '../model/types';

export const useUpdateCompanyProfileMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: UpdateCompanyProfileDto) => companyApi.updateMyCompany(dto),
    onSuccess: (updatedCompany) => {
      queryClient.setQueryData(companyKeys.myCompany(), updatedCompany);
    }
  });
};

