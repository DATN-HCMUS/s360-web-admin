import { useQuery } from '@tanstack/react-query';
import apiClient from 'shared/api/client';

export interface AdminDashboardStats {
  activeJobs: number;
  totalJobs: number;
  activeJobsGrowthPct: number;
  verifiedCompanies: number;
  companiesGrowthPct: number;
  totalStudents: number;
  studentsGrowthPct: number;
  monthApplications: number;
  appGrowthPct: number;
}

interface AdminDashboardStatsRaw {
  active_jobs: number;
  total_jobs: number;
  active_jobs_growth_pct?: number;
  verified_companies: number;
  companies_growth_pct?: number;
  total_students: number;
  students_growth_pct?: number;
  month_applications: number;
  app_growth_pct: number;
}

export const useAdminDashboardStats = () => {
  return useQuery<AdminDashboardStats>({
    queryKey: ['admin', 'dashboard', 'stats'],
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: any }>('/admin/dashboard/stats');
      const raw = data.data || {};
      return {
        activeJobs: raw.active_jobs ?? raw.activeJobs ?? 0,
        totalJobs: raw.total_jobs ?? raw.totalJobs ?? 0,
        activeJobsGrowthPct: raw.active_jobs_growth_pct ?? raw.activeJobsGrowthPct ?? 0,
        verifiedCompanies: raw.verified_companies ?? raw.verifiedCompanies ?? 0,
        companiesGrowthPct: raw.companies_growth_pct ?? raw.companiesGrowthPct ?? 0,
        totalStudents: raw.total_students ?? raw.totalStudents ?? 0,
        studentsGrowthPct: raw.students_growth_pct ?? raw.studentsGrowthPct ?? 0,
        monthApplications: raw.month_applications ?? raw.monthApplications ?? 0,
        appGrowthPct: raw.app_growth_pct ?? raw.appGrowthPct ?? 0
      };
    },
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    retry: 1
  });
};

export default useAdminDashboardStats;
