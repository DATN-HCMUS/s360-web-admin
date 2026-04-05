export interface CompanyJobIndustry {
  id: string;
  name: string;
}

/**
 * Mapping 1-1 với HrCompanyMapper.toCompanyDetailResponse() của backend.
 */
export interface CompanyProfile {
  id: string;
  organizationId: string;
  name: string;
  description: string | null;
  logoUrl: string | null;
  coverUrl: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  websiteUrl: string | null;
  address: string | null;
  province: string | null;
  ward: string | null;
  jobIndustry: CompanyJobIndustry | null;
  employeeCount: string | null;
  followerCount: number;
  workingDays: string | null;
  isVerified: boolean;
  verificationStatus: string | null;
  primaryDomain: string | null;
  verifiedAt: string | null;
  submittedAt: string | null;
  reviewedAt: string | null;
  reviewReason: string | null;
  reviewEvidenceNote: string | null;
  legalDocs?: Record<string, unknown> | null;
  socialLinks: Record<string, string> | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateCompanyProfileDto {
  name?: string;
  description?: string;
  logoUrl?: string;
  coverUrl?: string;
  contactEmail?: string;
  contactPhone?: string;
  websiteUrl?: string;
  address?: string;
  provinceId?: string;
  wardId?: string;
  jobIndustryId?: string;
  employeeCount?: string;
  workingDays?: string;
  socialLinks?: Record<string, string>;
  primaryDomain?: string;
  legalDocs?: Record<string, unknown>;
}

export interface UploadImageResult {
  url: string;
  key: string;
  bucket: string;
  originalName: string;
  size: number;
  mimetype: string;
}

export interface UploadCompanyImageParams {
  file: File;
  subfolder?: string;
}

/**
 * Khớp với EmployeeCountEnum trong company.entity.ts
 */
export const EMPLOYEE_COUNT_OPTIONS = ['1-10', '10-50', '50-200', '200-500', '500-1000', '1000-5000', '5000+'] as const;
