import { useMutation } from '@tanstack/react-query';
import { adminCompanyApi } from '../api/adminCompanyApi';

export const useAddCompanyDomain = () => {
  return useMutation({
    mutationFn: adminCompanyApi.addDomain
  });
};
