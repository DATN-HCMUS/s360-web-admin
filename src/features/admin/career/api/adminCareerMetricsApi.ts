import apiClient from 'shared/api/client';
import type { ApiResponse } from 'shared/types/common';
import type {
  RawCareerOverviewData,
  RawTrendDataPoint,
  RawTopItem,
  RawDistributionItem,
  CareerOverviewMetrics,
  TrendDataPoint,
  TopItem,
  DistributionItem
} from '../model/types';
import { mapCareerOverview, mapTrendDataPoint, mapTopItem, mapDistributionItem } from '../model/mappers';

export const adminCareerMetricsApi = {
  getOverview: async (period: string = '30d'): Promise<CareerOverviewMetrics> => {
    const { data } = await apiClient.get<ApiResponse<RawCareerOverviewData>>('/admin/career/metrics/overview', { params: { period } });
    return mapCareerOverview(data.data ?? ({} as RawCareerOverviewData));
  },

  getTrends: async (params: { metric: string; start_date?: string; end_date?: string; group_by?: string }): Promise<TrendDataPoint[]> => {
    const { data } = await apiClient.get<ApiResponse<RawTrendDataPoint[]>>('/admin/career/metrics/trends', { params });
    return Array.isArray(data.data) ? data.data.map(mapTrendDataPoint) : [];
  },

  getTop: async (metric: string, limit = 10): Promise<TopItem[]> => {
    const { data } = await apiClient.get<ApiResponse<RawTopItem[]>>('/admin/career/metrics/top', { params: { metric, limit } });
    return Array.isArray(data.data) ? data.data.map(mapTopItem) : [];
  },

  getDistribution: async (by: string): Promise<DistributionItem[]> => {
    const { data } = await apiClient.get<ApiResponse<RawDistributionItem[]>>('/admin/career/metrics/distribution', { params: { by } });
    return Array.isArray(data.data) ? data.data.map(mapDistributionItem) : [];
  }
};

export default adminCareerMetricsApi;
