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

const resolveResubmissionChangedFields = (metadata?: Record<string, unknown> | null): string[] => {
  const tracking = (metadata?.onboarding_tracking ?? null) as { last_resubmission_changes?: unknown } | null;
  const fields = tracking?.last_resubmission_changes;

  if (!Array.isArray(fields)) {
    return [];
  }

  return fields.map((value) => String(value ?? '').trim()).filter((value) => value.length > 0);
};

const resolveOnboardingTracking = (metadata?: Record<string, unknown> | null) =>
  (metadata?.onboarding_tracking ?? null) as {
    last_resubmission_changes?: unknown;
    last_submission_kind?: unknown;
    last_admin_feedback_reason?: unknown;
    last_admin_feedback_evidence_note?: unknown;
    last_admin_feedback_at?: unknown;
  } | null;

const resolveSubmissionKind = (metadata?: Record<string, unknown> | null): 'first_submission' | 'resubmission' | 'unknown' => {
  const tracking = resolveOnboardingTracking(metadata);
  const kind = String(tracking?.last_submission_kind ?? '')
    .trim()
    .toLowerCase();
  if (kind === 'first_submission') return 'first_submission';
  if (kind === 'resubmission') return 'resubmission';
  return 'unknown';
};

const resolveTrackingString = (value: unknown): string | null => {
  const normalized = String(value ?? '').trim();
  return normalized.length > 0 ? normalized : null;
};

const mapAdminCompany = (company: RawAdminCompany): AdminCompanyItem => {
  const org = company.organization ?? {};
  const jobIndustry = company.job_industry ?? company.jobIndustry ?? null;
  const tracking = resolveOnboardingTracking(company.metadata ?? null);
  const legalDocsRaw = ((company.metadata as { legal_docs?: unknown } | null)?.legal_docs ?? null) as Record<string, unknown> | null;

  return {
    id: company.id,
    name: org.name ?? company.name ?? 'Unknown',
    logoUrl: org.logo_url ?? org.logoUrl ?? null,
    coverUrl: org.cover_url ?? org.coverUrl ?? null,
    description: org.description ?? null,
    jobIndustry,
    employeeCount: company.employee_count ?? company.employeeCount ?? null,
    workingDays: company.working_days ?? company.workingDays ?? null,
    contactEmail: org.contact_email ?? org.contactEmail ?? null,
    contactPhone: org.contact_phone ?? org.contactPhone ?? null,
    websiteUrl: org.website_url ?? org.websiteUrl ?? null,
    address: org.address ?? null,
    socialLinks: company.social_links ?? company.socialLinks ?? null,
    legalDocs: legalDocsRaw,
    verificationStatus: company.verification_status ?? company.verificationStatus ?? null,
    primaryDomain: company.primary_domain ?? company.primaryDomain ?? null,
    isVerified: company.is_verified ?? company.isVerified ?? false,
    submittedAt: company.submitted_at ?? company.submittedAt ?? null,
    verifiedAt: company.verified_at ?? company.verifiedAt ?? null,
    reviewReason: company.review_reason ?? company.reviewReason ?? null,
    reviewEvidenceNote: company.review_evidence_note ?? company.reviewEvidenceNote ?? null,
    reviewedAt: company.reviewed_at ?? company.reviewedAt ?? null,
    resubmissionChangedFields: resolveResubmissionChangedFields(company.metadata ?? null),
    submissionKind: resolveSubmissionKind(company.metadata ?? null),
    previousAdminNote: resolveTrackingString(tracking?.last_admin_feedback_reason),
    previousAdminEvidenceNote: resolveTrackingString(tracking?.last_admin_feedback_evidence_note),
    previousAdminReviewedAt: resolveTrackingString(tracking?.last_admin_feedback_at),
    metadata: company.metadata ?? null,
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
