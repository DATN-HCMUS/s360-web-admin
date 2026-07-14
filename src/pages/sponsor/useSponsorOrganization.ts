import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import apiClient from 'shared/api/client';
import { useCurrentAdminUser } from 'utils/authUser';
import type { ScholarshipResponse } from 'types';

export const useSponsorOrganization = () => {
  const user = useCurrentAdminUser();
  const companyQuery = useQuery({
    queryKey: ['sponsor-company-detail', user?.companyId],
    queryFn: async () => {
      if (!user?.companyId) return null;
      const { data } = await apiClient.get(`/companies/${user.companyId}`);
      return data?.data ?? null;
    },
    enabled: user?.role === 'sponsor' && !!user?.companyId,
    retry: 1,
    staleTime: 0,
    refetchOnMount: 'always',
  });
  const companyName = companyQuery.data?.name || null;
  const scholarshipProviderQuery = useQuery({
    queryKey: ['sponsor-provider-lookup', companyName],
    queryFn: async () => {
      if (!companyName) return null;
      const { data } = await apiClient.get<ScholarshipResponse<any[]>>('/scholarships', {
        params: {
          provider: companyName,
          limit: 1,
          page: 1,
        },
      });
      const firstItem = data?.data?.[0];
      return firstItem
        ? {
            providerId: firstItem.providerId ?? firstItem.provider_id ?? null,
            providerName: firstItem.provider ?? companyName,
          }
        : null;
    },
    enabled: !!companyName,
    retry: 1,
    staleTime: 0,
    refetchOnMount: 'always',
  });

  const providerId = useMemo(() => {
    return (
      user?.providerId ||
      user?.organizationId ||
      user?.orgId ||
      scholarshipProviderQuery.data?.providerId ||
      companyQuery.data?.organizationId ||
      companyQuery.data?.organization_id ||
      companyQuery.data?.organization?.id
    );
  }, [
    companyQuery.data?.organization?.id,
    companyQuery.data?.organizationId,
    companyQuery.data?.organization_id,
    scholarshipProviderQuery.data?.providerId,
    user?.orgId,
    user?.organizationId,
    user?.providerId,
  ]);
  const providerName = scholarshipProviderQuery.data?.providerName || companyName || user?.name || null;

  return {
    user,
    providerId,
    providerName,
    company: companyQuery.data,
    isLoadingOrganization: companyQuery.isLoading || scholarshipProviderQuery.isLoading,
    isResolvingProviderId:
      user?.role === 'sponsor' && !providerId && (companyQuery.isFetching || scholarshipProviderQuery.isFetching),
    organizationError: companyQuery.error ?? scholarshipProviderQuery.error
  };
};
