import apiClient from 'shared/api/client';
import type { ApiResponse } from 'shared/types/common';
import type { OnboardingCompany, OnboardingStatus, RawOnboardingCompany } from '../model/types';

export const onboardingApi = {
  getStatus: async (): Promise<OnboardingStatus> => {
    const { data } = await apiClient.get<ApiResponse<{ is_linked?: boolean; isLinked?: boolean }>>('/admin/hr/onboarding/status');
    return {
      isLinked: data.data.is_linked ?? data.data.isLinked ?? false
    };
  },

  getCompanies: async (search: string): Promise<OnboardingCompany[]> => {
    const { data } = await apiClient.get<ApiResponse<RawOnboardingCompany[]>>('/admin/hr/onboarding/companies', {
      params: search ? { search } : undefined
    });

    return data.data.map((company) => ({
      id: company.id,
      organization: {
        id: company.organization?.id,
        name: company.organization?.name,
        description: company.organization?.description ?? null,
        logoUrl: company.organization?.logo_url ?? company.organization?.logoUrl ?? null,
        address: company.organization?.address ?? null
      },
      jobIndustry: company.job_industry ?? company.jobIndustry ?? null,
      employeeCount: company.employee_count ?? company.employeeCount ?? null,
      isVerified: company.is_verified ?? company.isVerified ?? false
    }));
  },

  linkCompany: async (companyId: string): Promise<void> => {
    await apiClient.post('/admin/hr/onboarding/link-company', {
      company_id: companyId
    });
  }
};

