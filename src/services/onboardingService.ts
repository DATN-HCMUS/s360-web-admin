import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import apiClient from './api';
import type { ApiResponse } from 'types';

// ── Types ──────────────────────────────────────────────────────────────────

export interface OnboardingCompany {
  id: string;
  organization: {
    id: string;
    name: string;
    description: string | null;
    logoUrl: string | null;
    address: string | null;
  };
  jobIndustry: { id: string; name: string } | null;
  employeeCount: string | null;
  isVerified: boolean;
}

// Raw shape returned by backend (snake_case entity fields)
interface RawCompany {
  id: string;
  organization?: {
    id: string;
    name: string;
    description?: string | null;
    logo_url?: string | null;
    logoUrl?: string | null;
    address?: string | null;
  };
  job_industry?: { id: string; name: string } | null;
  jobIndustry?: { id: string; name: string } | null;
  employee_count?: string | null;
  employeeCount?: string | null;
  is_verified?: boolean;
  isVerified?: boolean;
}

export interface OnboardingStatus {
  isLinked: boolean;
}

// ── Query keys ─────────────────────────────────────────────────────────────

export const onboardingKeys = {
  status: () => ['onboarding', 'status'] as const,
  companies: (search?: string) => ['onboarding', 'companies', search ?? ''] as const
};

// ── Hooks ──────────────────────────────────────────────────────────────────

export const useOnboardingStatus = () => {
  return useQuery({
    queryKey: onboardingKeys.status(),
    queryFn: async (): Promise<OnboardingStatus> => {
      const { data } = await apiClient.get<ApiResponse<{ is_linked?: boolean; isLinked?: boolean }>>('/admin/hr/onboarding/status');
      return {
        isLinked: data.data.is_linked ?? data.data.isLinked ?? false
      };
    }
    // staleTime inherits global default (5 min) from queryClient.ts
  });
};

export const useOnboardingCompanies = (search: string) => {
  return useQuery({
    queryKey: onboardingKeys.companies(search),
    queryFn: async (): Promise<OnboardingCompany[]> => {
      const { data } = await apiClient.get<ApiResponse<RawCompany[]>>('/admin/hr/onboarding/companies', {
        params: search ? { search } : undefined
      });
      // Map snake_case → camelCase returned from backend entity
      return data.data.map((c) => ({
        id: c.id,
        organization: {
          id: c.organization?.id,
          name: c.organization?.name,
          description: c.organization?.description ?? null,
          logoUrl: c.organization?.logo_url ?? c.organization?.logoUrl ?? null,
          address: c.organization?.address ?? null
        },
        jobIndustry: c.job_industry ?? c.jobIndustry ?? null,
        employeeCount: c.employee_count ?? c.employeeCount ?? null,
        isVerified: c.is_verified ?? c.isVerified ?? false
      }));
    },
    staleTime: 60 * 1000,
    placeholderData: (prev) => prev
  });
};

export const useLinkCompany = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (companyId: string): Promise<void> => {
      await apiClient.post('/admin/hr/onboarding/link-company', {
        company_id: companyId
      });
    },
    onSuccess: () => {
      // Invalidate the cached onboarding status so HRLayout re-fetches fresh data
      queryClient.invalidateQueries({ queryKey: onboardingKeys.status() });
    }
  });
};
