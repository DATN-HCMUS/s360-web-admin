import { useMutation } from '@tanstack/react-query';
import { companyApi } from '../api/companyApi';
import type { UploadCompanyImageParams } from '../model/types';

export const useUploadCompanyImageMutation = () => {
  return useMutation({
    mutationFn: (params: UploadCompanyImageParams) => companyApi.uploadCompanyImage(params)
  });
};
