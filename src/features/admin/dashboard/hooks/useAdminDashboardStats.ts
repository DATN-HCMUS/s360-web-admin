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
      const { data } = await apiClient.get<{ data: AdminDashboardStatsRaw }>(
        '/admin/dashboard/stats'
      );
      const raw = data.data;
      return {
        activeJobs: raw.active_jobs,
        totalJobs: raw.total_jobs,
        activeJobsGrowthPct: raw.active_jobs_growth_pct ?? 0,
        verifiedCompanies: raw.verified_companies,
        companiesGrowthPct: raw.companies_growth_pct ?? 0,
        totalStudents: raw.total_students,
        studentsGrowthPct: raw.students_growth_pct ?? 0,
        monthApplications: raw.month_applications,
        appGrowthPct: raw.app_growth_pct,
      };
    },
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    retry: 1,
  });
};

export default useAdminDashboardStats;