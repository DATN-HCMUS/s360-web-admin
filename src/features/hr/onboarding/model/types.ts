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
  verificationStatus?: string | null;
}

export interface OnboardingStatus {
  isLinked: boolean;
  portalStatus?: string | null;
  companyStatus?: string | null;
  workflowType?: 'onboarding' | 'profile_update' | null;
  hasEverBeenApproved?: boolean;
  allowedActions?: string[];
  accountDomain?: string | null;
  onboardingBlockReason?: 'existing_company_domain' | 'public_email_domain' | null;
  matchedCompany?: {
    id: string;
    name: string | null;
    verificationStatus: string | null;
  } | null;
}

export interface CreateOnboardingCompanyInput {
  name: string;
  jobIndustryId: string;
  contactEmail?: string;
  contactPhone?: string;
  websiteUrl?: string;
  address?: string;
  taxCode?: string;
  businessLicenseUrl?: string;
}

export interface OnboardingReviewLog {
  id: string;
  fromStatus: string;
  toStatus: string;
  reason?: string | null;
  actorAccountId?: string | null;
  createdAt: string;
}

export interface RawOnboardingCompany {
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
  verification_status?: string;
  verificationStatus?: string;
}
