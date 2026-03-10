import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from './api';
import type { Job, JobDetail, ApiResponse, JobFilterParams, JobStatusCounts, JobListItem } from 'types';

// ==============================|| JOB SERVICE - API HOOKS ||============================== //

// Query keys
export const jobKeys = {
  all: ['jobs'] as const,
  lists: () => [...jobKeys.all, 'list'] as const,
  list: (params: JobFilterParams) => [...jobKeys.lists(), params] as const,
  details: () => [...jobKeys.all, 'detail'] as const,
  detail: (id: string) => [...jobKeys.details(), id] as const,
  statusCounts: () => [...jobKeys.all, 'statusCounts'] as const,
  filterOptions: () => [...jobKeys.all, 'filterOptions'] as const
};

export interface FilterOption {
  label: string;
  value: string;
}

export interface FilterField {
  field: string;
  type: string;
  label: string;
  options: FilterOption[];
}

export interface FilterOptionsResponseData {
  filters: FilterField[];
}

// Fetch jobs list with filters
export const useJobs = (params: JobFilterParams) => {
  return useQuery({
    queryKey: jobKeys.list(params),
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<{ jobs: JobListItem[] }>>('/admin/hr/jobs', { params });
      return { jobs: data.data?.jobs ?? [] };
    }
  });
};

// Fetch single job by ID
export const useJob = (id: string) => {
  return useQuery({
    queryKey: jobKeys.detail(id),
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<JobDetail>>(`/admin/hr/jobs/${id}`);
      return data.data;
    },
    enabled: !!id
  });
};

// Fetch job status counts
export const useJobStatusCounts = () => {
  return useQuery({
    queryKey: jobKeys.statusCounts(),
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<JobStatusCounts>>('/admin/hr/jobs/status-counts');
      return data.data;
    }
  });
};

// Fetch all available filter options (industries, functions, provinces, etc.)
export const useJobFilterOptions = () => {
  return useQuery({
    queryKey: jobKeys.filterOptions(),
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<FilterOptionsResponseData>>('/jobs/filters/options');
      return data.data?.filters ?? [];
    },
    staleTime: 24 * 60 * 60 * 1000 // Cache for 24h as this data is very stable
  });
};

// Create a new job
export const useCreateJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (jobData: Partial<Job>) => {
      const { data } = await apiClient.post<ApiResponse<Job>>('/admin/hr/jobs', jobData);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: jobKeys.lists() });
      queryClient.invalidateQueries({ queryKey: jobKeys.statusCounts() });
    }
  });
};

// Update an existing job
export const useUpdateJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, jobData }: { id: string; jobData: Partial<Job> }) => {
      const { data } = await apiClient.put<ApiResponse<Job>>(`/admin/hr/jobs/${id}`, jobData);
      return data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: jobKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: jobKeys.lists() });
      queryClient.invalidateQueries({ queryKey: jobKeys.statusCounts() });
    }
  });
};

// Delete a job
export const useDeleteJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.delete<ApiResponse<void>>(`/admin/hr/jobs/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: jobKeys.lists() });
      queryClient.invalidateQueries({ queryKey: jobKeys.statusCounts() });
    }
  });
};

// Duplicate a job
export const useDuplicateJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.post<ApiResponse<Job>>(`/admin/hr/jobs/${id}/duplicate`);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: jobKeys.lists() });
      queryClient.invalidateQueries({ queryKey: jobKeys.statusCounts() });
    }
  });
};

// Update job status (e.g., publish, unpublish, archive)
export const useUpdateJobStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: Job['status'] }) => {
      const { data } = await apiClient.patch<ApiResponse<Job>>(`/admin/hr/jobs/${id}/status`, { status });
      return data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: jobKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: jobKeys.lists() });
      queryClient.invalidateQueries({ queryKey: jobKeys.statusCounts() });
    }
  });
};
