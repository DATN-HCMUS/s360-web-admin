import apiClient from 'shared/api/client';
import type { ApiResponse } from 'shared/types/common';
import type {
  CreateOnboardingCompanyInput,
  OnboardingCompany,
  OnboardingReviewLog,
  OnboardingStatus,
  RawOnboardingCompany
} from '../model/types';

export const onboardingApi = {
  getStatus: async (): Promise<OnboardingStatus> => {
    const { data } = await apiClient.get<
      ApiResponse<{
        is_linked?: boolean;
        isLinked?: boolean;
        portal_status?: string;
        portalStatus?: string;
        company_status?: string;
        companyStatus?: string;
        workflow_type?: 'onboarding' | 'profile_update' | null;
        workflowType?: 'onboarding' | 'profile_update' | null;
        has_ever_been_approved?: boolean;
        hasEverBeenApproved?: boolean;
        allowed_actions?: string[];
        allowedActions?: string[];
        account_domain?: string | null;
        accountDomain?: string | null;
        onboarding_block_reason?: 'existing_company_domain' | 'public_email_domain' | null;
        onboardingBlockReason?: 'existing_company_domain' | 'public_email_domain' | null;
        matched_company?: {
          id: string;
          name?: string | null;
          verification_status?: string | null;
          verificationStatus?: string | null;
        } | null;
        matchedCompany?: {
          id: string;
          name?: string | null;
          verification_status?: string | null;
          verificationStatus?: string | null;
        } | null;
      }>
    >('/admin/hr/onboarding/status');
    const matchedCompany = data.data.matched_company ?? data.data.matchedCompany ?? null;
    return {
      isLinked: data.data.is_linked ?? data.data.isLinked ?? false,
      portalStatus: data.data.portal_status ?? data.data.portalStatus ?? null,
      companyStatus: data.data.company_status ?? data.data.companyStatus ?? null,
      workflowType: data.data.workflow_type ?? data.data.workflowType ?? null,
      hasEverBeenApproved: data.data.has_ever_been_approved ?? data.data.hasEverBeenApproved ?? false,
      allowedActions: data.data.allowed_actions ?? data.data.allowedActions ?? [],
      accountDomain: data.data.account_domain ?? data.data.accountDomain ?? null,
      onboardingBlockReason: data.data.onboarding_block_reason ?? data.data.onboardingBlockReason ?? null,
      matchedCompany: matchedCompany
        ? {
            id: matchedCompany.id,
            name: matchedCompany.name ?? null,
            verificationStatus: matchedCompany.verification_status ?? matchedCompany.verificationStatus ?? null
          }
        : null
    };
  },

  createCompany: async (input: CreateOnboardingCompanyInput): Promise<OnboardingCompany> => {
    const taxCode = input.taxCode?.trim();
    const businessLicenseUrl = input.businessLicenseUrl?.trim();
    const legalDocsPayload: Record<string, string> = {};
    if (taxCode) legalDocsPayload.tax_code = taxCode;
    if (businessLicenseUrl) legalDocsPayload.business_license_url = businessLicenseUrl;

    const payload = {
      name: input.name,
      job_industry_id: input.jobIndustryId,
      contact_email: input.contactEmail,
      contact_phone: input.contactPhone,
      website_url: input.websiteUrl,
      address: input.address,
      legal_docs: Object.keys(legalDocsPayload).length > 0 ? legalDocsPayload : undefined
    } as Record<string, unknown>;

    Object.keys(payload).forEach((key) => payload[key] === undefined && delete payload[key]);

    const { data } = await apiClient.post<ApiResponse<RawOnboardingCompany>>('/admin/hr/onboarding/create-company', payload);
    const company = data.data;
    return {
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
      isVerified: company.is_verified ?? company.isVerified ?? false,
      verificationStatus: company.verification_status ?? company.verificationStatus ?? null
    };
  },

  submitForReview: async (reason?: string): Promise<void> => {
    await apiClient.post('/admin/hr/onboarding/submit', reason ? { reason } : {});
  },

  withdrawSubmission: async (reason?: string): Promise<void> => {
    await apiClient.post('/admin/hr/onboarding/withdraw', reason ? { reason } : {});
  },

  getReviewHistory: async (): Promise<OnboardingReviewLog[]> => {
    const { data } = await apiClient.get<
      ApiResponse<
        Array<{
          id: string;
          from_status?: string;
          fromStatus?: string;
          to_status?: string;
          toStatus?: string;
          reason?: string | null;
          actor_account_id?: string | null;
          actorAccountId?: string | null;
          created_at?: string;
          createdAt?: string;
        }>
      >
    >('/admin/hr/onboarding/review-history');
    return data.data.map((item) => ({
      id: item.id,
      fromStatus: item.from_status ?? item.fromStatus ?? '',
      toStatus: item.to_status ?? item.toStatus ?? '',
      reason: item.reason ?? null,
      actorAccountId: item.actor_account_id ?? item.actorAccountId ?? null,
      createdAt: item.created_at ?? item.createdAt ?? ''
    }));
  }
};
