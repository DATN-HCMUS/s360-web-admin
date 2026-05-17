export interface RawCareerOverviewData {
  active_jobs: number;
  new_jobs: number;
  companies_posting: number;
  applications: number;
  interviews: number;
  contact_reveals: number;
  saves: number;
  reports: number;
  avg_salary: number | null;
  median_salary: number | null;
}

export interface CareerOverviewMetrics {
  activeJobs: number;
  newJobs: number;
  companiesPosting: number;
  applications: number;
  interviews: number;
  contactReveals: number;
  saves: number;
  reports: number;
  avgSalary: number | null;
  medianSalary: number | null;
}

export interface RawTrendDataPoint {
  period: string;
  value: number;
}

export interface TrendDataPoint {
  period: string;
  value: number;
}

export interface RawTopItem {
  id: string;
  name: string;
  value: number;
}

export interface TopItem {
  id: string;
  name: string;
  value: number;
}

export interface RawDistributionItem {
  key: string;
  label?: string | null;
  value: number;
}

export interface DistributionItem {
  key: string;
  label?: string | null;
  value: number;
}
