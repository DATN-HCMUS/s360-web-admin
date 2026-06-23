export interface FunnelStageItem {
  stage: string;
  count: number;
  conversionRate: number | null;
  dropOff: number;
}

export interface FunnelAnalyticsResponse {
  funnel: FunnelStageItem[];
  totalApplications: number;
  overallConversionRate: number | null;
}

export interface HrActivityStat {
  hrAccountId: string;
  displayName: string;
  activityCount: number;
}

export interface HrPerformanceResponse {
  avgTimeToHireDays: number | null;
  avgTimeToFillDays: number | null;
  totalHrActivityCount: number;
  hrActivityByMember: HrActivityStat[];
}
