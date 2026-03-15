import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import apiClient from './api';
import type {
  Job,
  JobStatus,
  ApiResponse,
  PaginatedResponse,
  JobFilterParams,
  JobStatusCounts,
  JobCreatePayload,
  JobUpdatePayload,
  JobFiltersOptions,
  JobOptionItem
} from 'types';

// ==============================|| JOB SERVICE - API HOOKS ||============================== //

// Query keys
export const jobKeys = {
  all: ['jobs'] as const,
  lists: () => [...jobKeys.all, 'list'] as const,
  list: (params: JobFilterParams) => [...jobKeys.lists(), params] as const,
  details: () => [...jobKeys.all, 'detail'] as const,
  detail: (id: string) => [...jobKeys.details(), id] as const,
  statusCounts: () => [...jobKeys.all, 'statusCounts'] as const,
  filterOptions: () => [...jobKeys.all, 'filter-options'] as const
};

const normalizeOptionItems = (source: unknown): JobOptionItem[] => {
  if (!Array.isArray(source)) {
    return [];
  }

  return source
    .map((item: any) => ({
      value: String(item?.id ?? item?.uuid ?? item?.value ?? ''),
      label: String(item?.label ?? item?.name ?? item?.title ?? item?.value ?? '')
    }))
    .filter((item) => item.value && item.label);
};

const normalizeJobStatus = (value: unknown): JobStatus => {
  const normalizedValue = String(value ?? '')
    .trim()
    .toLowerCase();

  if (normalizedValue === 'active' || normalizedValue === 'pending' || normalizedValue === 'expired' || normalizedValue === 'draft') {
    return normalizedValue;
  }

  const statusAliasMap: Record<string, JobStatus> = {
    published: 'active',
    open: 'active',
    approved: 'active',
    active_job: 'active',
    waiting: 'pending',
    review: 'pending',
    in_review: 'pending',
    pending_approval: 'pending',
    closed: 'expired',
    inactive: 'expired',
    archived: 'expired',
    disabled: 'expired',
    unpublished: 'draft'
  };

  return statusAliasMap[normalizedValue] ?? 'draft';
};

const normalizeText = (value: unknown, fallback = ''): string => {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed || fallback;
  }

  if (typeof value === 'number') {
    return Number.isFinite(value) ? String(value) : fallback;
  }

  if (Array.isArray(value)) {
    const parts = value
      .map((item) => normalizeText(item))
      .map((item) => item.trim())
      .filter(Boolean);
    return parts.length ? parts.join(', ') : fallback;
  }

  if (value && typeof value === 'object') {
    const objectValue = value as Record<string, unknown>;
    const candidate =
      normalizeText(objectValue.name) ||
      normalizeText(objectValue.label) ||
      normalizeText(objectValue.title) ||
      normalizeText(objectValue.value) ||
      normalizeText(objectValue.id) ||
      normalizeText(objectValue.uuid);

    return candidate || fallback;
  }

  return fallback;
};

const normalizeLocationText = (row: any): string => {
  const rawLocation = row?.location;

  if (rawLocation && typeof rawLocation === 'object' && !Array.isArray(rawLocation)) {
    const province = normalizeText((rawLocation as any)?.province);
    const address = normalizeText((rawLocation as any)?.address);
    const combined = [province, address].filter(Boolean).join(', ');
    if (combined) {
      return combined;
    }
  }

  return (
    normalizeText(rawLocation) ||
    normalizeText(row?.province) ||
    normalizeText(row?.provinceName) ||
    normalizeText(row?.address) ||
    '-'
  );
};

const normalizeJobEntity = (row: any): Job => {
  const salaryMin = Number(row?.salaryMin ?? row?.salary_min ?? row?.salary?.min ?? 0);
  const salaryMax = Number(row?.salaryMax ?? row?.salary_max ?? row?.salary?.max ?? salaryMin);
  const views = Number(row?.views ?? row?.viewCount ?? row?.view_count ?? 0);
  const applicants = Number(row?.applicants ?? row?.applicantCount ?? row?.applicant_count ?? row?.apply_count ?? 0);
  const title = normalizeText(row?.title, 'Chưa có tiêu đề');
  const company = normalizeText(row?.company) || normalizeText(row?.company_name);
  const category =
    normalizeText(row?.category) ||
    normalizeText(row?.jobIndustry) ||
    normalizeText(row?.jobIndustryName) ||
    normalizeText(row?.job_industry) ||
    'Chưa phân loại';
  const subCategory =
    normalizeText(row?.subCategory) ||
    normalizeText(row?.sub_category) ||
    normalizeText(row?.jobFunction) ||
    normalizeText(row?.jobFunctionName) ||
    normalizeText(row?.job_function) ||
    'Chưa phân nhóm';
  const location = normalizeLocationText(row);

  return {
    ...row,
    title,
    company,
    category,
    subCategory,
    location,
    deadline: normalizeText(row?.deadline) || normalizeText(row?.expires_at) || normalizeText(row?.created_at),
    salaryMin: Number.isFinite(salaryMin) ? salaryMin : 0,
    salaryMax: Number.isFinite(salaryMax) ? salaryMax : Number.isFinite(salaryMin) ? salaryMin : 0,
    views: Number.isFinite(views) ? views : 0,
    applicants: Number.isFinite(applicants) ? applicants : 0,
    status: normalizeJobStatus(row?.status)
  } as Job;
};

const normalizeJobListResponse = (payload: any): PaginatedResponse<Job> => {
  const source = payload?.data && !Array.isArray(payload?.data) ? payload.data : payload;
  const meta = payload?.meta ?? source?.meta ?? {};

  const rows = Array.isArray(source?.data)
    ? source.data
    : Array.isArray(source?.jobs)
      ? source.jobs
    : Array.isArray(source?.items)
      ? source.items
      : Array.isArray(source)
        ? source
        : [];

  return {
    data: rows.map(normalizeJobEntity),
    total: source?.total ?? source?.count ?? meta?.total ?? rows.length,
    page: source?.page ?? meta?.current_page ?? 1,
    limit: source?.limit ?? meta?.per_page ?? 20,
    totalPages: source?.totalPages ?? source?.total_pages ?? meta?.total_pages ?? 1
  };
};

const normalizeStatusCountsResponse = (payload: any): JobStatusCounts => {
  const source = payload?.data ?? payload ?? {};

  return {
    all: Number(source.all ?? 0),
    active: Number(source.active ?? 0),
    pending: Number(source.pending ?? 0),
    expired: Number(source.expired ?? 0),
    draft: Number(source.draft ?? 0)
  };
};

const normalizeJobFiltersOptions = (payload: any): JobFiltersOptions => {
  const source = payload?.data ?? payload ?? {};

  const filters: Array<{ field?: string; options?: unknown }> = Array.isArray(source?.filters) ? source.filters : [];
  const findOptionsByField = (field: string) => filters.find((item) => item.field === field)?.options;

  return {
    jobType: normalizeOptionItems(findOptionsByField('job_type') ?? source.job_type ?? source.jobType),
    jobIndustry: normalizeOptionItems(
      findOptionsByField('job_industry_id') ?? source.job_industry_id ?? source.jobIndustryId ?? source.job_industry
    ),
    jobFunction: normalizeOptionItems(
      findOptionsByField('job_function_id') ?? source.job_function_id ?? source.jobFunctionId ?? source.job_function
    ),
    province: normalizeOptionItems(findOptionsByField('province_id') ?? source.province_id ?? source.provinceId ?? source.province),
    jobExperienceLevel: normalizeOptionItems(
      findOptionsByField('job_experience_level_id') ??
        source.job_experience_level_id ??
        source.jobExperienceLevelId ??
        source.job_experience_level
    )
  };
};

const normalizeJobDetailResponse = (payload: any): Job => {
  const source = payload?.data?.job ?? payload?.data ?? payload?.job ?? payload;
  return normalizeJobEntity(source);
};

export const useJobFilterOptions = () => {
  return useQuery({
    queryKey: jobKeys.filterOptions(),
    queryFn: async () => {
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
      const { data } = await axios.get(`${baseUrl}/jobs/filters/options`, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      return normalizeJobFiltersOptions(data);
    },
    staleTime: 10 * 60 * 1000
  });
};

// Fetch jobs list with filters
export const useJobs = (params: JobFilterParams) => {
  return useQuery({
    queryKey: jobKeys.list(params),
    queryFn: async () => {
      const queryParams = {
        search: params.search,
        status: params.status ?? 'all',
        sort_by: 'created_at',
        sort_order: 'desc',
        page: params.page ?? 1,
        limit: params.limit ?? 20
      };

      const { data } = await apiClient.get('/admin/hr/jobs', { params: queryParams });
      return normalizeJobListResponse(data);
    }
  });
};

// Fetch single job by ID
export const useJob = (id: string, enabled = true) => {
  return useQuery({
    queryKey: jobKeys.detail(id),
    queryFn: async () => {
      const { data } = await apiClient.get(`/admin/hr/jobs/${id}`);
      return normalizeJobDetailResponse(data);
    },
    enabled: enabled && !!id
  });
};

// Fetch job status counts
export const useJobStatusCounts = () => {
  return useQuery({
    queryKey: jobKeys.statusCounts(),
    queryFn: async () => {
      const { data } = await apiClient.get('/admin/hr/jobs/status-counts');
      return normalizeStatusCountsResponse(data);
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
    mutationFn: async (jobData: JobCreatePayload) => {
      const rawJobType = String((jobData as any)?.jobType ?? (jobData as any)?.job_type ?? '')
        .trim()
        .toLowerCase();

      const allowedJobTypes = new Set(['full_time', 'part_time', 'internship', 'contract']);
      const aliasMap: Record<string, string> = {
        'full time': 'full_time',
        'part time': 'part_time',
        intern: 'internship'
      };

      const normalizedJobType = allowedJobTypes.has(rawJobType)
        ? rawJobType
        : aliasMap[rawJobType] ?? 'internship';

      const payload: any = {
        company: jobData.company,
        companyId: jobData.companyId,
        title: jobData.title,
        description: jobData.description,
        requirements: jobData.requirements,
        benefits: jobData.benefits,
        deadline: jobData.deadline,
        jobIndustryId: jobData.jobIndustryId,
        jobFunctionId: jobData.jobFunctionId,
        provinceId: jobData.provinceId,
        jobExperienceLevelId: jobData.jobExperienceLevelId,
        salaryMin: jobData.salaryMin,
        salaryMax: jobData.salaryMax,
        jobType: normalizedJobType
      };

      delete payload.job_type;

      const { data } = await apiClient.post<ApiResponse<Job>>('/admin/hr/jobs', payload);
      return normalizeJobEntity(data.data);
    },
    onSuccess: (createdJob) => {
      queryClient.setQueriesData({ queryKey: jobKeys.lists() }, (oldData: unknown) => {
        if (!oldData || typeof oldData !== 'object') {
          return oldData;
        }

        const current = oldData as PaginatedResponse<Job>;
        const currentRows = Array.isArray(current.data) ? current.data : [];

        if (currentRows.some((item) => item.id === createdJob.id)) {
          return oldData;
        }

        return {
          ...current,
          data: [createdJob, ...currentRows],
          total: Number(current.total ?? 0) + 1
        };
      });

      queryClient.invalidateQueries({ queryKey: jobKeys.lists() });
      queryClient.invalidateQueries({ queryKey: jobKeys.statusCounts() });
    }
  });
};

// Update an existing job
export const useUpdateJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, jobData }: { id: string; jobData: JobUpdatePayload }) => {
      const payload: JobUpdatePayload = {
        company: jobData.company,
        companyId: jobData.companyId,
        title: jobData.title,
        description: jobData.description,
        requirements: jobData.requirements,
        benefits: jobData.benefits,
        deadline: jobData.deadline,
        jobType: jobData.jobType,
        jobIndustryId: jobData.jobIndustryId,
        jobFunctionId: jobData.jobFunctionId,
        provinceId: jobData.provinceId,
        jobExperienceLevelId: jobData.jobExperienceLevelId,
        salaryMin: jobData.salaryMin,
        salaryMax: jobData.salaryMax
      };

      Object.keys(payload).forEach((key) => {
        if ((payload as any)[key] === undefined) {
          delete (payload as any)[key];
        }
      });

      const { data } = await apiClient.put<ApiResponse<Job>>(`/admin/hr/jobs/${id}`, payload);
      return normalizeJobEntity(data.data);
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
      return normalizeJobEntity(data.data);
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
      return normalizeJobEntity(data.data);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: jobKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: jobKeys.lists() });
      queryClient.invalidateQueries({ queryKey: jobKeys.statusCounts() });
    }
  });
};
