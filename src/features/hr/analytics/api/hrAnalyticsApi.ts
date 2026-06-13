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
    const { data } = await apiClient.get<ApiResponse<FunnelAnalyticsResponse>>(`${BASE}/funnel`, {
      params,
    });
    return data.data;
  },

  async getPerformance(params: AnalyticsFilterParams): Promise<HrPerformanceResponse> {
    const { data } = await apiClient.get<ApiResponse<HrPerformanceResponse>>(`${BASE}/performance`, {
      params,
    });
    return data.data;
  },
};
