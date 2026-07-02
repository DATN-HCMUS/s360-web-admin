import apiClient from 'shared/api/client';
import type { ApiResponse } from 'shared/types/common';
import type { FunnelAnalyticsResponse, HrPerformanceResponse } from '../model/types';

export interface AnalyticsFilterParams {
  from?: string;
  to?: string;
  jobId?: string;
  hrAccountId?: string;
}

const BASE = '/admin/hr/analytics';

export const hrAnalyticsApi = {
  async getFunnel(params: AnalyticsFilterParams): Promise<FunnelAnalyticsResponse> {
    const { data } = await apiClient.get<ApiResponse<any>>(`${BASE}/funnel`, {
      params
    });
    const raw = data?.data || {};
    return {
      funnel: (raw.funnel || []).map((s: any) => ({
        stage: s.stage,
        count: s.count ?? 0,
        conversionRate: s.conversionRate ?? s.conversion_rate ?? null,
        dropOff: s.dropOff ?? s.drop_off ?? 0
      })),
      totalApplications: raw.totalApplications ?? raw.total_applications ?? 0,
      overallConversionRate: raw.overallConversionRate ?? raw.overall_conversion_rate ?? null
    };
  },

  async getPerformance(params: AnalyticsFilterParams): Promise<HrPerformanceResponse> {
    const { data } = await apiClient.get<ApiResponse<any>>(`${BASE}/performance`, {
      params
    });
    const raw = data?.data || {};
    return {
      avgTimeToHireDays: raw.avgTimeToHireDays ?? raw.avg_time_to_hire_days ?? null,
      avgTimeToFillDays: raw.avgTimeToFillDays ?? raw.avg_time_to_fill_days ?? null,
      totalHrActivityCount: raw.totalHrActivityCount ?? raw.total_hr_activity_count ?? 0,
      hrActivityByMember: (raw.hrActivityByMember ?? raw.hr_activity_by_member ?? []).map((m: any) => ({
        hrAccountId: m.hrAccountId ?? m.hr_account_id,
        displayName: m.displayName ?? m.display_name,
        activityCount: m.activityCount ?? m.activity_count ?? 0
      }))
    };
  }
};
