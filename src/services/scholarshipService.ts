import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from './api';
import { notifySuccess, notifyError } from 'utils/notification';
import type { Scholarship, ScholarshipListItem, ScholarshipStatus, PaginatedResponse, ApiResponse } from 'types';

// ==============================|| SCHOLARSHIP API CALLS ||============================== //

interface ScholarshipParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: ScholarshipStatus | 'all';
  sort?: 'createdAt' | 'deadline' | 'amount';
  order?: 'asc' | 'desc';
}

interface ApplicationsParams {
  page?: number;
  limit?: number;
  status?: 'submitted' | 'under_review' | 'approved' | 'rejected';
}

export const scholarshipApi = {
  getScholarships: async (params: ScholarshipParams = {}) => {
    const { data } = await apiClient.get<any>('/hr/scholarships', {
      params: {
        page: params.page || 1,
        limit: params.limit || 10,
        ...(params.search && { search: params.search }),
        ...(params.status && params.status !== 'all' && { status: params.status }),
        ...(params.sort && { sort: params.sort }),
        ...(params.order && { order: params.order })
      }
    });

    // Map backend response to frontend format
    const scholarships = Array.isArray(data.data) ? data.data : [data.data];
    return {
      items: scholarships.map((item: any) => ({
        id: item.id,
        title: item.title,
        company: item.company,
        description: item.description,
        amount: item.amount,
        amountCurrency: item.amount_currency || 'USD',
        deadline: item.deadline,
        status: item.status,
        applicationCount: item.application_count || 0,
        awardedCount: item.awarded_count || 0,
        totalSlots: item.total_slots || 1,
        minGPA: item.min_g_p_a || 0,
        targetMajors: item.target_majors || [],
        requirements: item.requirements || [],
        benefits: item.benefits || [],
        createdAt: item.created_at,
        updatedAt: item.updated_at
      })),
      total: data.meta?.total || scholarships.length
    };
  },

  getScholarshipDetail: async (id: string) => {
    const { data } = await apiClient.get<any>(`/hr/scholarships/${id}`);

    // Map backend response to frontend format (snake_case to camelCase)
    const item = data.data;
    return {
      id: item.id,
      title: item.title,
      company: item.company,
      description: item.description,
      amount: item.amount,
      amountCurrency: item.amount_currency || 'USD',
      deadline: item.deadline,
      status: item.status,
      applicationCount: item.application_count || 0,
      awardedCount: item.awarded_count || 0,
      totalSlots: item.total_slots || 1,
      minGPA: item.min_g_p_a || 0,
      targetMajors: item.target_majors || [],
      requirements: item.requirements || [],
      benefits: item.benefits || [],
      createdAt: item.created_at,
      updatedAt: item.updated_at
    };
  },

  getStatsSummary: async () => {
    const { data } = await apiClient.get<any>('/hr/scholarships/stats/summary');

    // Map backend response to frontend format
    return {
      totalActive: data.data?.total_active || 0,
      totalApplications: data.data?.total_applications || 0,
      totalAwarded: data.data?.total_awarded || 0,
      totalValue: data.data?.total_value || 0
    };
  },

  createScholarship: async (scholarship: Omit<Scholarship, 'id' | 'createdAt' | 'updatedAt' | 'applicationCount' | 'awardedCount'>) => {
    const { data } = await apiClient.post<ApiResponse<Scholarship>>('/hr/scholarships', scholarship);
    return data.data;
  },

  updateScholarship: async (id: string, scholarship: Partial<Scholarship>) => {
    // Filter out all read-only and system fields
    const { id: _id, applicationCount, awardedCount, createdAt, updatedAt, amountCurrency, ...updatePayload } = scholarship;

    // Build payload with only allowed fields in camelCase
    const payload: Record<string, any> = {};

    if (updatePayload.title !== undefined && updatePayload.title !== null) payload.title = updatePayload.title;
    if (updatePayload.company !== undefined && updatePayload.company !== null) payload.company = updatePayload.company;
    if (updatePayload.description !== undefined && updatePayload.description !== null) payload.description = updatePayload.description;
    if (updatePayload.amount !== undefined && updatePayload.amount !== null) payload.amount = Number(updatePayload.amount);
    if (updatePayload.deadline !== undefined && updatePayload.deadline !== null) payload.deadline = updatePayload.deadline;
    if (updatePayload.status !== undefined && updatePayload.status !== null) payload.status = updatePayload.status;
    if (updatePayload.totalSlots !== undefined && updatePayload.totalSlots !== null) payload.totalSlots = Number(updatePayload.totalSlots);
    if (updatePayload.minGPA !== undefined && updatePayload.minGPA !== null) payload.minGPA = Number(updatePayload.minGPA);
    if (updatePayload.targetMajors !== undefined && Array.isArray(updatePayload.targetMajors))
      payload.targetMajors = updatePayload.targetMajors;
    if (updatePayload.requirements !== undefined && Array.isArray(updatePayload.requirements))
      payload.requirements = updatePayload.requirements;
    if (updatePayload.benefits !== undefined && Array.isArray(updatePayload.benefits)) payload.benefits = updatePayload.benefits;

    const { data } = await apiClient.put<ApiResponse<Scholarship>>(`/hr/scholarships/${id}`, payload);
    return data.data;
  },

  deleteScholarship: async (id: string) => {
    if (!id || id.trim() === '') {
      throw new Error('Invalid scholarship ID');
    }
    const { data } = await apiClient.delete<ApiResponse<void>>(`/hr/scholarships/${id}`);
    return data.data;
  },

  duplicateScholarship: async (id: string) => {
    const { data } = await apiClient.post<ApiResponse<Scholarship>>(`/hr/scholarships/${id}/duplicate`, {});
    return data.data;
  },

  getApplications: async (id: string, params: ApplicationsParams = {}) => {
    const { data } = await apiClient.get<ApiResponse<PaginatedResponse<Record<string, unknown>>>>(`/hr/scholarships/${id}/applications`, {
      params: {
        page: params.page || 1,
        limit: params.limit || 10,
        ...(params.status && { status: params.status })
      }
    });
    return data.data;
  }
};

// ==============================|| REACT QUERY HOOKS ||============================== //

export const useScholarships = (params: ScholarshipParams = {}) => {
  return useQuery({
    queryKey: ['scholarships', params],
    queryFn: () => scholarshipApi.getScholarships(params),
    staleTime: 5 * 60 * 1000
  });
};

export const useScholarshipDetail = (id: string) => {
  return useQuery({
    queryKey: ['scholarship', id],
    queryFn: () => scholarshipApi.getScholarshipDetail(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000
  });
};

export const useStatsSummary = () => {
  return useQuery({
    queryKey: ['scholarship-stats'],
    queryFn: () => scholarshipApi.getStatsSummary(),
    staleTime: 5 * 60 * 1000
  });
};

export const useCreateScholarship = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (scholarship: Omit<Scholarship, 'id' | 'createdAt' | 'updatedAt' | 'applicationCount' | 'awardedCount'>) =>
      scholarshipApi.createScholarship(scholarship),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scholarships'] });
      queryClient.invalidateQueries({ queryKey: ['scholarship-stats'] });
      notifySuccess('Scholarship created successfully');
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      notifyError(err.response?.data?.message || 'Failed to create scholarship');
    }
  });
};

export const useUpdateScholarship = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, scholarship }: { id: string; scholarship: Partial<Scholarship> }) =>
      scholarshipApi.updateScholarship(id, scholarship),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scholarships'] });
      queryClient.invalidateQueries({ queryKey: ['scholarship-stats'] });
      notifySuccess('Scholarship updated successfully');
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      notifyError(err.response?.data?.message || 'Failed to update scholarship');
    }
  });
};

export const useDeleteScholarship = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => scholarshipApi.deleteScholarship(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scholarships'] });
      queryClient.invalidateQueries({ queryKey: ['scholarship-stats'] });
      notifySuccess('Scholarship deleted successfully');
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      notifyError(err.response?.data?.message || 'Failed to delete scholarship');
    }
  });
};

export const useDuplicateScholarship = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => scholarshipApi.duplicateScholarship(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scholarships'] });
      queryClient.invalidateQueries({ queryKey: ['scholarship-stats'] });
      notifySuccess('Scholarship duplicated successfully');
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      notifyError(err.response?.data?.message || 'Failed to duplicate scholarship');
    }
  });
};

export const useGetApplications = (id: string, params: ApplicationsParams = {}) => {
  return useQuery({
    queryKey: ['scholarship-applications', id, params],
    queryFn: () => scholarshipApi.getApplications(id, params),
    enabled: !!id,
    staleTime: 5 * 60 * 1000
  });
};
