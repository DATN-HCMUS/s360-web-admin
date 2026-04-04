import apiClient from 'shared/api/client';
import type { ApiResponse } from 'shared/types/common';
import type {
  AdminCompanyDomainInput,
  AdminCompanyItem,
  AdminCompanyRejectInput,
  AdminProvisionResult,
  AdminProvisionModeratorResult,
  AdminCompanyResubmitInput,
  AdminProvisionModeratorInput,
  AdminCompanyReviewInput,
  AdminProvisionInput,
  RawAdminCompany
} from '../model/types';

const mapAdminCompany = (company: RawAdminCompany): AdminCompanyItem => {
  const org = company.organization ?? {};
  const jobIndustry = company.job_industry ?? company.jobIndustry ?? null;
  return {
    id: company.id,
    name: org.name ?? company.name ?? 'Unknown',
    logoUrl: org.logo_url ?? org.logoUrl ?? null,
    jobIndustry,
    employeeCount: company.employee_count ?? company.employeeCount ?? null,
    contactEmail: org.contact_email ?? org.contactEmail ?? null,
    websiteUrl: org.website_url ?? org.websiteUrl ?? null,
    address: org.address ?? null,
    verificationStatus: company.verification_status ?? company.verificationStatus ?? null,
    primaryDomain: company.primary_domain ?? company.primaryDomain ?? null,
    isVerified: company.is_verified ?? company.isVerified ?? false,
    reviewReason: company.review_reason ?? company.reviewReason ?? null,
    reviewEvidenceNote: company.review_evidence_note ?? company.reviewEvidenceNote ?? null,
    reviewedAt: company.reviewed_at ?? company.reviewedAt ?? null,
    createdAt: company.created_at ?? company.createdAt ?? '',
    updatedAt: company.updated_at ?? company.updatedAt ?? ''
  };
};

export const adminCompanyApi = {
  listPending: async (): Promise<AdminCompanyItem[]> => {
    const { data } = await apiClient.get<ApiResponse<RawAdminCompany[]>>('/admin/companies/pending');
    return data.data.map(mapAdminCompany);
  },

  approve: async ({ companyId, reason }: AdminCompanyReviewInput): Promise<void> => {
    await apiClient.post(`/admin/companies/${companyId}/approve`, reason ? { reason } : {});
  },

  reject: async ({ companyId, reason }: AdminCompanyRejectInput): Promise<void> => {
    await apiClient.post(`/admin/companies/${companyId}/reject`, { reason });
  },

  requestResubmission: async ({ companyId, reason }: AdminCompanyResubmitInput): Promise<void> => {
    await apiClient.post(`/admin/companies/${companyId}/request-resubmission`, { reason });
  },

  addDomain: async ({ companyId, domain }: AdminCompanyDomainInput): Promise<void> => {
    await apiClient.post(`/admin/companies/${companyId}/domains`, { domain });
  },

  provision: async (input: AdminProvisionInput): Promise<AdminProvisionResult> => {
    if (input.role === 'MOD') {
      const payload: AdminProvisionModeratorInput = {
        email: input.email,
        temporaryPassword: input.password?.trim() || undefined,
        reason: input.reason
      };
      const { data } = await apiClient.post<ApiResponse<AdminProvisionModeratorResult>>('/admin/companies/provision-moderator', payload);
      return {
        role: 'MOD',
        accountId: data.data.accountId,
        email: data.data.email,
        temporaryPassword: data.data.temporaryPassword
      };
    }

    await apiClient.post('/admin/companies/provision', {
      email: input.email,
      password: input.password,
      fullName: input.fullName,
      companyName: input.companyName,
      jobIndustryId: input.jobIndustryId,
      domain: input.domain,
      contactEmail: input.contactEmail,
      contactPhone: input.contactPhone,
      websiteUrl: input.websiteUrl,
      address: input.address,
      provinceId: input.provinceId,
      wardId: input.wardId,
      description: input.description,
      reason: input.reason
    });

    return { role: 'HR' };
  }
};
