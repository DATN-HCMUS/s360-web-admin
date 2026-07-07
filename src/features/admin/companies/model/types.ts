export type CompanyVerificationStatus = 'UNVERIFIED' | 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED' | 'REQUIRES_RESUBMISSION' | string;

export type CompanyReviewContextType = 'first_submission' | 'profile_update_after_approved' | 'admin_requested_resubmission' | 'unknown';

export interface AdminCompanyReviewContext {
  type: CompanyReviewContextType;
  baselineStatusBeforeSubmit: string | null;
  hasPreviousApproval: boolean;
  changedFields: string[];
  changedFieldCount: number;
  submittedAt: string | null;
}

export interface AdminCompanyItem {
  id: string;
  name: string;
  logoUrl: string | null;
  coverUrl: string | null;
  description: string | null;
  jobIndustry: { id: string; name: string } | null;
  employeeCount: string | null;
  workingDays: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  websiteUrl: string | null;
  address: string | null;
  socialLinks: Record<string, string> | null;
  legalDocs: Record<string, unknown> | null;
  verificationStatus: CompanyVerificationStatus | null;
  primaryDomain: string | null;
  isVerified: boolean;
  submittedAt: string | null;
  verifiedAt: string | null;
  reviewReason: string | null;
  reviewEvidenceNote: string | null;
  reviewedAt: string | null;
  resubmissionChangedFields: string[];
  submissionKind: 'first_submission' | 'resubmission' | 'profile_update_after_approved' | 'unknown';
  reviewContext: AdminCompanyReviewContext;
  previousAdminNote: string | null;
  previousAdminEvidenceNote: string | null;
  previousAdminReviewedAt: string | null;
  metadata?: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

export interface RawAdminCompany {
  id: string;
  name?: string;
  organization?: {
    id?: string;
    name?: string;
    description?: string | null;
    logo_url?: string | null;
    logoUrl?: string | null;
    cover_url?: string | null;
    coverUrl?: string | null;
    contact_email?: string | null;
    contactEmail?: string | null;
    contact_phone?: string | null;
    contactPhone?: string | null;
    website_url?: string | null;
    websiteUrl?: string | null;
    address?: string | null;
  };
  job_industry?: { id: string; name: string } | null;
  jobIndustry?: { id: string; name: string } | null;
  employee_count?: string | null;
  employeeCount?: string | null;
  working_days?: string | null;
  workingDays?: string | null;
  social_links?: Record<string, string> | null;
  socialLinks?: Record<string, string> | null;
  verification_status?: string | null;
  verificationStatus?: string | null;
  primary_domain?: string | null;
  primaryDomain?: string | null;
  is_verified?: boolean;
  isVerified?: boolean;
  submitted_at?: string | null;
  submittedAt?: string | null;
  verified_at?: string | null;
  verifiedAt?: string | null;
  review_reason?: string | null;
  reviewReason?: string | null;
  review_evidence_note?: string | null;
  reviewEvidenceNote?: string | null;
  reviewed_at?: string | null;
  reviewedAt?: string | null;
  metadata?: Record<string, unknown> | null;
  reviewContext?: {
    type?: string | null;
    baselineStatusBeforeSubmit?: string | null;
    baseline_status_before_submit?: string | null;
    hasPreviousApproval?: boolean;
    has_previous_approval?: boolean;
    changedFields?: unknown;
    changed_fields?: unknown;
    changedFieldCount?: number;
    changed_field_count?: number;
    submittedAt?: string | null;
    submitted_at?: string | null;
  } | null;
  review_context?: {
    type?: string | null;
    baselineStatusBeforeSubmit?: string | null;
    baseline_status_before_submit?: string | null;
    hasPreviousApproval?: boolean;
    has_previous_approval?: boolean;
    changedFields?: unknown;
    changed_fields?: unknown;
    changedFieldCount?: number;
    changed_field_count?: number;
    submittedAt?: string | null;
    submitted_at?: string | null;
  } | null;
  created_at?: string;
  createdAt?: string;
  updated_at?: string;
  updatedAt?: string;
}

export interface AdminCompanyReviewInput {
  companyId: string;
  reason?: string;
}

export interface AdminCompanyResubmitInput {
  companyId: string;
  reason: string;
}

export interface AdminCompanyRejectInput {
  companyId: string;
  reason: string;
}

export interface AdminCompanyDomainInput {
  companyId: string;
  domain: string;
}

export interface AdminProvisionInput {
  email: string;
  password?: string;
  role?: 'HR' | 'MOD';
  fullName: string;
  companyName: string;
  jobIndustryId: string;
  domain?: string;
  contactEmail?: string;
  contactPhone?: string;
  websiteUrl?: string;
  address?: string;
  provinceId?: string;
  wardId?: string;
  description?: string;
  reason: string;
}

export interface AdminProvisionModeratorInput {
  email: string;
  temporaryPassword?: string;
  reason: string;
}

export interface AdminProvisionModeratorResult {
  accountId: string;
  email: string;
  role: string;
  temporaryPassword: string;
}

export type AdminProvisionResult =
  | { role: 'HR' }
  | {
      role: 'MOD';
      accountId: string;
      email: string;
      temporaryPassword: string;
    };
