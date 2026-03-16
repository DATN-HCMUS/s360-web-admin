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

export interface OnboardingStatus {
  isLinked: boolean;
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
}

