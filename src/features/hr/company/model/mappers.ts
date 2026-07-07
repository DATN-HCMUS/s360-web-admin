import type { CompanyJobIndustry, CompanyProfile } from './types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapCompanyProfile(d: any): CompanyProfile {
  return {
    id: d.id,
    organizationId: d.organization_id ?? d.organizationId,
    name: d.name,
    description: d.description ?? null,
    logoUrl: d.logo_url ?? d.logoUrl ?? null,
    coverUrl: d.cover_url ?? d.coverUrl ?? null,
    contactEmail: d.contact_email ?? d.contactEmail ?? null,
    contactPhone: d.contact_phone ?? d.contactPhone ?? null,
    websiteUrl: d.website_url ?? d.websiteUrl ?? null,
    address: d.address ?? null,
    province: d.province ?? null,
    ward: d.ward ?? null,
    jobIndustry: (d.job_industry ?? d.jobIndustry) as CompanyJobIndustry | null,
    employeeCount: d.employee_count ?? d.employeeCount ?? null,
    followerCount: d.follower_count ?? d.followerCount ?? 0,
    workingDays: d.working_days ?? d.workingDays ?? null,
    isVerified: d.is_verified ?? d.isVerified ?? false,
    verificationStatus: d.verification_status ?? d.verificationStatus ?? null,
    primaryDomain: d.primary_domain ?? d.primaryDomain ?? null,
    verifiedAt: d.verified_at ?? d.verifiedAt ?? null,
    submittedAt: d.submitted_at ?? d.submittedAt ?? null,
    reviewedAt: d.reviewed_at ?? d.reviewedAt ?? null,
    reviewReason: d.review_reason ?? d.reviewReason ?? null,
    reviewEvidenceNote: d.review_evidence_note ?? d.reviewEvidenceNote ?? null,
    legalDocs: d.legal_docs ?? d.legalDocs ?? d.metadata?.legal_docs ?? null,
    socialLinks: d.social_links ?? d.socialLinks ?? null,
    metadata: d.metadata ?? null,
    createdAt: d.created_at ?? d.createdAt,
    updatedAt: d.updated_at ?? d.updatedAt
  };
}
