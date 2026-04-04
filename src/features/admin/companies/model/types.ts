export type CompanyVerificationStatus = 'UNVERIFIED' | 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED' | 'REQUIRES_RESUBMISSION' | string;

export interface AdminCompanyItem {
  id: string;
  name: string;
  logoUrl: string | null;
  jobIndustry: { id: string; name: string } | null;
  employeeCount: string | null;
  contactEmail: string | null;
  websiteUrl: string | null;
  address: string | null;
  verificationStatus: CompanyVerificationStatus | null;
  primaryDomain: string | null;
  isVerified: boolean;
  reviewReason: string | null;
  reviewEvidenceNote: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RawAdminCompany {
  id: string;
  name?: string;
  organization?: {
    id?: string;
    name?: string;
    logo_url?: string | null;
    logoUrl?: string | null;
    contact_email?: string | null;
    contactEmail?: string | null;
    website_url?: string | null;
    websiteUrl?: string | null;
    address?: string | null;
  };
  job_industry?: { id: string; name: string } | null;
  jobIndustry?: { id: string; name: string } | null;
  employee_count?: string | null;
  employeeCount?: string | null;
  verification_status?: string | null;
  verificationStatus?: string | null;
  primary_domain?: string | null;
  primaryDomain?: string | null;
  is_verified?: boolean;
  isVerified?: boolean;
  review_reason?: string | null;
  reviewReason?: string | null;
  review_evidence_note?: string | null;
  reviewEvidenceNote?: string | null;
  reviewed_at?: string | null;
  reviewedAt?: string | null;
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
