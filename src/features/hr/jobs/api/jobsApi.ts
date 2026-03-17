import apiClient from 'shared/api/client';
import type { ApiResponse } from 'shared/types/common';
import type {
  FilterOptionsResponseData,
  HrJob,
  HrJobCreateInput,
  HrJobDetail,
  HrJobFilterParams,
  HrJobListItem,
  HrJobStatus,
  HrJobStatusCounts,
  HrJobUpdateInput
} from '../model/types';

const HR_JOBS_BASE = '/admin/hr/jobs';

export const hrJobsApi = {
  getList: async (params: HrJobFilterParams): Promise<{ jobs: HrJobListItem[] }> => {
    const { data } = await apiClient.get<ApiResponse<{ jobs: HrJobListItem[] }>>(HR_JOBS_BASE, {
      params: {
        page: params.page,
        limit: params.limit,
        search: params.search,
        status: params.status,
        sort_by: params.sortBy,
        sort_order: params.sortOrder
      }
    });
    return { jobs: data.data?.jobs ?? [] };
  },

  getDetail: async (id: string): Promise<HrJobDetail> => {
    const { data } = await apiClient.get<ApiResponse<HrJobDetail>>(`${HR_JOBS_BASE}/${id}`);
    return data.data;
  },

  getStatusCounts: async (): Promise<HrJobStatusCounts> => {
    const { data } = await apiClient.get<ApiResponse<HrJobStatusCounts>>(`${HR_JOBS_BASE}/status-counts`);
    return data.data;
  },

  getFilterOptions: async () => {
    const { data } = await apiClient.get<ApiResponse<FilterOptionsResponseData>>('/jobs/filters/options');
    return data.data?.filters ?? [];
  },

  create: async (jobData: HrJobCreateInput): Promise<HrJob> => {
    const { data } = await apiClient.post<ApiResponse<HrJob>>(HR_JOBS_BASE, jobData);
    return data.data;
  },

  update: async ({ id, jobData }: { id: string; jobData: HrJobUpdateInput }): Promise<HrJob> => {
    const { data } = await apiClient.put<ApiResponse<HrJob>>(`${HR_JOBS_BASE}/${id}`, jobData);
    return data.data;
  },

  remove: async (id: string): Promise<ApiResponse<void>> => {
    const { data } = await apiClient.delete<ApiResponse<void>>(`${HR_JOBS_BASE}/${id}`);
    return data;
  },

  duplicate: async (id: string): Promise<HrJob> => {
    const { data } = await apiClient.post<ApiResponse<HrJob>>(`${HR_JOBS_BASE}/${id}/duplicate`);
    return data.data;
  },

  updateStatus: async ({ id, status }: { id: string; status: HrJobStatus }): Promise<HrJob> => {
    const { data } = await apiClient.patch<ApiResponse<HrJob>>(`${HR_JOBS_BASE}/${id}/status`, { status });
    return data.data;
  }
};

