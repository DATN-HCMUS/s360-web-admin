import { useQuery } from '@tanstack/react-query';
import apiClient from 'shared/api/client';

export interface MarketIndustryItem {
  id: string;
  name: string;
  applications: number;
  jobs: number;
  growth: number;
}

export interface HotRoleItem {
  id: string;
  name: string;
  pct: number;
}

export interface AdminMarketInsightsResponse {
  industries: MarketIndustryItem[];
  hotRolesByIndustry: Record<string, HotRoleItem[]>;
}

interface AdminMarketInsightsRaw {
  industries: MarketIndustryItem[];
  hot_roles_by_industry: Record<string, HotRoleItem[]>;
}

export const useAdminMarketInsights = () => {
  return useQuery<AdminMarketInsightsResponse>({
    queryKey: ['admin', 'dashboard', 'market-insights'],
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: any }>('/admin/dashboard/market-insights');
      const raw = data.data || {};
      return {
        industries: raw.industries ?? [],
        hotRolesByIndustry: raw.hotRolesByIndustry ?? raw.hot_roles_by_industry ?? {}
      };
    },
    staleTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
    retry: 1
  });
};

export default useAdminMarketInsights;
