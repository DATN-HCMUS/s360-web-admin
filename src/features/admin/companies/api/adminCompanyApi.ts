import apiClient from 'shared/api/client';
import type { ApiResponse } from 'shared/types/common';
import { PLATFORM_ROLES } from 'shared/constants/roles';
import type {
  AdminCompanyReviewContext,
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

const resolveLegacyContextTypeFromMetadata = (metadata?: Record<string, unknown> | null): AdminCompanyReviewContext['type'] => {
  const tracking = resolveOnboardingTracking(metadata);
  const kind = String(tracking?.last_submission_kind ?? '')
    .trim()
    .toLowerCase();

  if (kind === 'profile_change_resubmission') return 'profile_update_after_approved';
  if (kind === 'resubmission') return 'admin_requested_resubmission';
  if (kind === 'first_submission') return 'first_submission';
  return 'unknown';
};

const normalizeReviewContextType = (value: unknown): AdminCompanyReviewContext['type'] => {
  const normalized = String(value ?? '')
    .trim()
    .toLowerCase();

  if (normalized === 'first_submission') return 'first_submission';
  if (normalized === 'profile_update_after_approved') return 'profile_update_after_approved';
  if (normalized === 'admin_requested_resubmission') return 'admin_requested_resubmission';
  return 'unknown';
};

const toStringArray = (value: unknown): string[] => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.map((item) => String(item ?? '').trim()).filter((item) => item.length > 0);
};

const resolveReviewContext = (raw: RawAdminCompany, metadata?: Record<string, unknown> | null): AdminCompanyReviewContext => {
  const rawContext = raw.reviewContext ?? raw.review_context ?? null;
  const type = normalizeReviewContextType(rawContext?.type);
  const changedFields = toStringArray(rawContext?.changedFields ?? rawContext?.changed_fields);
  const fallbackChangedFields = resolveResubmissionChangedFields(metadata);
  const submissionKind = resolveSubmissionKind(metadata);
  const legacyType = resolveLegacyContextTypeFromMetadata(metadata);

  const rawStatus = String(raw.verificationStatus ?? raw.verification_status ?? '').trim().toUpperCase();
  const inferredFallbackType: AdminCompanyReviewContext['type'] =
    rawStatus === 'REQUIRES_RESUBMISSION' || rawStatus === 'REJECTED'
      ? 'admin_requested_resubmission'
      : 'first_submission';

  return {
    type:
      type !== 'unknown'
        ? type
        : legacyType !== 'unknown'
          ? legacyType
          : submissionKind === 'resubmission'
            ? 'admin_requested_resubmission'
            : submissionKind === 'first_submission'
              ? 'first_submission'
              : inferredFallbackType,
    baselineStatusBeforeSubmit:
      resolveTrackingString(rawContext?.baselineStatusBeforeSubmit ?? rawContext?.baseline_status_before_submit) ?? null,
    hasPreviousApproval: Boolean(rawContext?.hasPreviousApproval ?? rawContext?.has_previous_approval),
    changedFields: changedFields.length > 0 ? changedFields : fallbackChangedFields,
    changedFieldCount:
      Number(rawContext?.changedFieldCount ?? rawContext?.changed_field_count) ||
      (changedFields.length > 0 ? changedFields.length : fallbackChangedFields.length),
    submittedAt: resolveTrackingString(rawContext?.submittedAt ?? rawContext?.submitted_at)
  };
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
  const reviewContext = resolveReviewContext(company, company.metadata ?? null);

  const resolvedSubmissionKind: AdminCompanyItem['submissionKind'] =
    reviewContext.type === 'profile_update_after_approved'
      ? 'profile_update_after_approved'
      : reviewContext.type === 'admin_requested_resubmission'
        ? 'resubmission'
        : reviewContext.type === 'first_submission'
          ? 'first_submission'
          : resolveSubmissionKind(company.metadata ?? null);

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
    resubmissionChangedFields: reviewContext.changedFields,
    submissionKind: resolvedSubmissionKind,
    reviewContext,
    previousAdminNote: resolveTrackingString(tracking?.last_admin_feedback_reason),
    previousAdminEvidenceNote: resolveTrackingString(tracking?.last_admin_feedback_evidence_note),
    previousAdminReviewedAt: resolveTrackingString(tracking?.last_admin_feedback_at),
    metadata: company.metadata ?? null,
    createdAt: company.created_at ?? company.createdAt ?? '',
    updatedAt: company.updated_at ?? company.updatedAt ?? ''
  };
};

export const adminCompanyApi = {
  listPending: async (params?: {
    page?: number;
    limit?: number;
    status?: string;
    context?: string;
    sortBy?: string;
    search?: string;
  }): Promise<{
    data: AdminCompanyItem[];
    meta: {
      total: number;
      per_page: number;
      current_page: number;
      total_pages: number;
      statusCounts: {
        pending: number;
        requiresResubmission: number;
        rejected: number;
        approved: number;
      };
      contextCounts: {
        firstSubmission: number;
        profileUpdate: number;
        adminResubmission: number;
      };
    };
  }> => {
    const { data } = await apiClient.get<ApiResponse<{ data: RawAdminCompany[]; meta: any }>>(
      '/admin/companies/pending',
      { params }
    );
    const rawData = data?.data || { data: [], meta: {} as any };
    const rawMeta = rawData.meta ?? {};
    const rawStatus = rawMeta.statusCounts ?? rawMeta.status_counts ?? {};
    const rawContext = rawMeta.contextCounts ?? rawMeta.context_counts ?? {};
    return {
      data: (rawData.data || []).map(mapAdminCompany),
      meta: {
        ...rawMeta,
        total: rawMeta.total ?? rawMeta.totalCount ?? 0,
        statusCounts: {
          // Support both snake_case (backend) and camelCase
          pending: rawStatus.pending ?? rawStatus.pending_review ?? 0,
          requiresResubmission: rawStatus.requiresResubmission ?? rawStatus.requires_resubmission ?? 0,
          rejected: rawStatus.rejected ?? 0,
          approved: rawStatus.approved ?? 0
        },
        contextCounts: {
          firstSubmission: rawContext.firstSubmission ?? rawContext.first_submission ?? 0,
          profileUpdate: rawContext.profileUpdate ?? rawContext.profile_update ?? rawContext.profile_update_after_approved ?? 0,
          adminResubmission: rawContext.adminResubmission ?? rawContext.admin_resubmission ?? rawContext.admin_requested_resubmission ?? 0
        }
      }
    };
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

  requestUpdateChanges: async ({ companyId, reason }: AdminCompanyResubmitInput): Promise<void> => {
    await apiClient.post(`/admin/companies/${companyId}/request-update-changes`, { reason });
  },

  rejectUpdate: async ({ companyId, reason }: AdminCompanyRejectInput): Promise<void> => {
    await apiClient.post(`/admin/companies/${companyId}/reject-update`, { reason });
  },

  addDomain: async ({ companyId, domain }: AdminCompanyDomainInput): Promise<void> => {
    await apiClient.post(`/admin/companies/${companyId}/domains`, { domain });
  },

  provision: async (input: AdminProvisionInput): Promise<AdminProvisionResult> => {
    if (input.role === PLATFORM_ROLES.MOD) {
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
