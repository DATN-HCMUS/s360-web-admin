import type {
  RawCareerOverviewData,
  CareerOverviewMetrics,
  RawTrendDataPoint,
  TrendDataPoint,
  RawTopItem,
  TopItem,
  RawDistributionItem,
  DistributionItem
} from './types';

const asNumber = (v: unknown): number => (typeof v === 'number' ? v : Number(v) || 0);

export const mapCareerOverview = (raw: RawCareerOverviewData): CareerOverviewMetrics => ({
  activeJobs: asNumber(raw.active_jobs),
  newJobs: asNumber(raw.new_jobs),
  companiesPosting: asNumber(raw.companies_posting),
  applications: asNumber(raw.applications),
  interviews: asNumber(raw.interviews),
  contactReveals: asNumber(raw.contact_reveals),
  saves: asNumber(raw.saves),
  reports: asNumber(raw.reports),
  avgSalary: raw.avg_salary === null ? null : asNumber(raw.avg_salary),
  medianSalary: raw.median_salary === null ? null : asNumber(raw.median_salary)
});

export const mapTrendDataPoint = (raw: RawTrendDataPoint): TrendDataPoint => ({
  period: raw.period,
  value: asNumber(raw.value)
});

export const mapTopItem = (raw: RawTopItem): TopItem => ({
  id: raw.id,
  name: raw.name,
  value: asNumber(raw.value)
});

export const mapDistributionItem = (raw: RawDistributionItem): DistributionItem => ({
  key: raw.key,
  label: raw.label ?? null,
  value: asNumber(raw.value)
});
