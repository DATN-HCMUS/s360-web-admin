import { useQuery } from '@tanstack/react-query';
import { hrJobsApi } from 'features/hr/jobs/api/jobsApi';

/** Fetches active HR jobs for the job-based sourcing dropdown */
export const useJobOptions = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['hr', 'jobs', 'options'],
    queryFn: () => hrJobsApi.getList({ limit: 100, status: 'active' }),
    staleTime: 5 * 60 * 1000
  });

  return {
    jobs: (data?.jobs ?? []).map((j) => ({ id: j.id, title: j.title })),
    isLoading
  };
};
