import { useMutation } from '@tanstack/react-query';
import { adminCompanyApi } from '../api/adminCompanyApi';

export const useProvisionCompany = () => {
  return useMutation({
    mutationFn: adminCompanyApi.provision
  });
};
