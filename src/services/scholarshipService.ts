/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import apiClient from 'shared/api/client';
import type { Scholarship, ScholarshipMeta, ScholarshipResponse, ScholarshipRequirement, ScholarshipDocument } from 'types';

export interface ScholarshipListParams {
  page?: number;
  limit?: number;
  category_id?: string;
  provider_id?: string;
  provider?: string;
  active?: string;
  open_application?: string;
  high_amount?: string;
  search?: string;
  major?: string;
  university?: string;
  min_value?: string;
}

export interface ScholarshipListResult {
  items: Scholarship[];
  meta?: ScholarshipMeta;
}

export interface ScholarshipQueryOptions {
  enabled?: boolean;
}

export const scholarshipKeys = {
  all: ['scholarships'] as const,
  lists: () => [...scholarshipKeys.all, 'list'] as const,
  list: (params: ScholarshipListParams) => [...scholarshipKeys.lists(), params] as const,
  details: () => [...scholarshipKeys.all, 'detail'] as const,
  detail: (id: string) => [...scholarshipKeys.details(), id] as const,
  requirements: (id: string) => [...scholarshipKeys.all, 'requirements', id] as const,
  documents: (id: string) => [...scholarshipKeys.all, 'documents', id] as const
};

const normalizeScholarship = (item: any): Scholarship => {
  const normalizedMinimumGpaScale = Number(item.minimumGpaScale ?? item.minimum_gpa_scale ?? 4) === 10 ? 10 : 4;

  return {
    id: item.id,
    name: item.name,
    description: item.description,
    eligibilityCriteria: item.eligibilityCriteria ?? item.eligibility_criteria,
    provider: item.provider,
    providerId: item.providerId ?? item.provider_id,
    targetMajors: item.targetMajors ?? item.target_majors,
    targetUniversities: item.targetUniversities ?? item.target_universities,
    minimumGpa: item.minimumGpa ?? item.minimum_gpa,
    minimumGpaScale: normalizedMinimumGpaScale,
    level: item.level,
    startDate: item.startDate ?? item.start_date,
    isRecurring: item.isRecurring ?? item.is_recurring,
    recurringType: item.recurringType ?? item.recurring_type,
    amount: item.amount,

    currency: item.currency,
    quantity: item.quantity,
    applicationDeadline: item.applicationDeadline ?? item.application_deadline,
    resultAnnouncementDate: item.resultAnnouncementDate ?? item.result_announcement_date,
    benefits: item.benefits,
    contactEmail: item.contactEmail ?? item.contact_email,
    contactPhone: item.contactPhone ?? item.contact_phone,
    officialWebsite: item.officialWebsite ?? item.official_website,
    image: item.image,
    categoryId: item.categoryId ?? item.category_id,
    isActive: item.isActive ?? item.is_active,
    createdAt: item.createdAt ?? item.created_at,
    updatedAt: item.updatedAt ?? item.updated_at,
    applicationCount: item.applicationCount ?? item.application_count ?? 0
  } as Scholarship;
};

const normalizeListResponse = (response: ScholarshipResponse<Scholarship[]>): ScholarshipListResult => {
  return {
    items: (response.data ?? []).map(normalizeScholarship),
    meta: response.meta
  };
};

export const useScholarships = (params: ScholarshipListParams, options?: ScholarshipQueryOptions) => {
  return useQuery({
    queryKey: scholarshipKeys.list(params),
    queryFn: async () => {
      const { data } = await apiClient.get<ScholarshipResponse<Scholarship[]>>('/scholarships', { params });
      return normalizeListResponse(data);
    },
    enabled: options?.enabled ?? true
  });
};

export const useScholarship = (id?: string) => {
  return useQuery({
    queryKey: id ? scholarshipKeys.detail(id) : scholarshipKeys.details(),
    queryFn: async () => {
      const { data } = await apiClient.get<ScholarshipResponse<Scholarship>>(`/scholarships/${id}`);
      return data.data ? normalizeScholarship(data.data) : undefined;
    },
    enabled: !!id
  });
};

export const useScholarshipRequirements = (id?: string) => {
  return useQuery({
    queryKey: id ? scholarshipKeys.requirements(id) : ([...scholarshipKeys.all, 'requirements'] as const),
    queryFn: async () => {
      const { data } = await apiClient.get<ScholarshipResponse<ScholarshipRequirement[]>>(`/scholarships/${id}/requirements`);
      return (data.data ?? []).map((item: any) => ({
        id: item.id,
        scholarshipId: item.scholarshipId ?? item.scholarship_id,
        title: item.title,
        description: item.description,
        isRequired: item.isRequired ?? item.is_required,
        sortOrder: item.sortOrder ?? item.sort_order,
        createdAt: item.createdAt ?? item.created_at,
        updatedAt: item.updatedAt ?? item.updated_at
      }));
    },
    enabled: !!id
  });
};

export const useScholarshipDocuments = (id?: string) => {
  return useQuery({
    queryKey: id ? scholarshipKeys.documents(id) : ([...scholarshipKeys.all, 'documents'] as const),
    queryFn: async () => {
      const { data } = await apiClient.get<ScholarshipResponse<ScholarshipDocument[]>>(`/scholarships/${id}/documents`);
      return (data.data ?? []).map((item: any) => ({
        id: item.id,
        scholarshipId: item.scholarshipId ?? item.scholarship_id,
        documentName: item.documentName ?? item.document_name,
        documentType: item.documentType ?? item.document_type,
        isRequired: item.isRequired ?? item.is_required,
        maxFileSizeMb: item.maxFileSizeMb ?? item.max_file_size_mb,
        sampleUrl: item.sampleUrl ?? item.sample_url,
        createdAt: item.createdAt ?? item.created_at,
        updatedAt: item.updatedAt ?? item.updated_at
      }));
    },
    enabled: !!id
  });
};

export const useCreateScholarshipRequirement = () => {
  return useMutation({
    mutationFn: async ({ scholarshipId, payload }: { scholarshipId: string; payload: Partial<ScholarshipRequirement> }) => {
      const { data } = await apiClient.post<ScholarshipResponse<ScholarshipRequirement>>(
        `/scholarships/${scholarshipId}/requirements`,
        payload
      );
      return data.data;
    }
  });
};

export const useUpdateScholarshipRequirement = () => {
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: Partial<ScholarshipRequirement> }) => {
      const { data } = await apiClient.put<ScholarshipResponse<ScholarshipRequirement>>(`/scholarships/requirements/${id}`, payload);
      return data.data;
    }
  });
};

export const useDeleteScholarshipRequirement = () => {
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.delete<ScholarshipResponse<void>>(`/scholarships/requirements/${id}`);
      return data;
    }
  });
};

export const useCreateScholarshipDocument = () => {
  return useMutation({
    mutationFn: async ({ scholarshipId, payload }: { scholarshipId: string; payload: Partial<ScholarshipDocument> }) => {
      const { data } = await apiClient.post<ScholarshipResponse<ScholarshipDocument>>(`/scholarships/${scholarshipId}/documents`, payload);
      return data.data;
    }
  });
};

export const useUpdateScholarshipDocument = () => {
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: Partial<ScholarshipDocument> }) => {
      const { data } = await apiClient.put<ScholarshipResponse<ScholarshipDocument>>(`/scholarships/documents/${id}`, payload);
      return data.data;
    }
  });
};

export const useDeleteScholarshipDocument = () => {
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.delete<ScholarshipResponse<void>>(`/scholarships/documents/${id}`);
      return data;
    }
  });
};

export const useCreateScholarship = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: Partial<Scholarship>) => {
      const { data } = await apiClient.post<ScholarshipResponse<Scholarship>>('/scholarships', payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: scholarshipKeys.lists() });
    }
  });
};

export const useUpdateScholarship = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: Partial<Scholarship> }) => {
      const { data } = await apiClient.put<ScholarshipResponse<Scholarship>>(`/scholarships/${id}`, payload);
      return data.data;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: scholarshipKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: scholarshipKeys.lists() });
    }
  });
};

export const useDeleteScholarship = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.delete<ScholarshipResponse<void>>(`/scholarships/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: scholarshipKeys.lists() });
    }
  });
};

export const useUploadImage = () => {
  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);

      const { data } = await apiClient.post<ScholarshipResponse<{ url: string }>>('/upload/image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return data.data?.url;
    }
  });
};

export const useScholarshipApplications = (scholarshipId?: string) => {
  return useQuery({
    queryKey: ['scholarship-applications', scholarshipId],
    queryFn: async () => {
      const { data } = await apiClient.get<ScholarshipResponse<any[]>>('/student-scholarships', {
        params: { scholarship_id: scholarshipId }
      });
      return (data.data as any)?.items || [];
    },
    enabled: !!scholarshipId
  });
};

export const useOrganizationApplications = (organizationId?: string, page: number = 1, limit: number = 20) => {
  return useQuery({
    queryKey: ['organization-applications', organizationId, page, limit],
    queryFn: async () => {
      if (!organizationId) return { items: [], total: 0, page: 1, limit };
      const { data } = await apiClient.get('/student-scholarships/organization/' + organizationId, {
        params: { page, limit }
      });
      // backend returns { items, total, page, limit }
      return data.data as any;
    },
    enabled: !!organizationId
  });
};

export const useApplicationDetail = (id?: string) => {
  return useQuery({
    queryKey: ['scholarship-application-detail', id],
    queryFn: async () => {
      if (!id) return undefined;
      const { data } = await apiClient.get<ScholarshipResponse<any>>(`/student-scholarships/${id}`);
      return data.data;
    },
    enabled: !!id
  });
};

export const useUpdateApplicationStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: any }) => {
      const { data } = await apiClient.put(`/student-scholarships/${id}/status`, payload);
      return data.data;
    },
    onSuccess: (_data, variables) => {
      // Invalidate organization applications and scholarship lists/details
      queryClient.invalidateQueries({ queryKey: ['organization-applications'] });
      queryClient.invalidateQueries({ queryKey: scholarshipKeys.lists() });
    }
  });
};

export const useOrganizationSummary = (organizationId?: string) => {
  return useQuery({
    queryKey: ['scholarship-organization-summary', organizationId],
    queryFn: async () => {
      if (!organizationId) return undefined;
      const { data } = await apiClient.get(`/scholarships/organization/${organizationId}/summary`);
      return data.data;
    },
    enabled: !!organizationId
  });
};
