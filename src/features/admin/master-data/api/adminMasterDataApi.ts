import apiClient from 'shared/api/client';
import type { ApiResponse } from 'shared/types/common';
import type {
  AdminCreateJobIndustryInput,
  AdminCreateMasterDataInput,
  AdminJobIndustry,
  AdminJobIndustryFilters,
  AdminMasterDataFilters,
  AdminMasterDataItem,
  AdminUpdateJobIndustryInput,
  AdminUpdateMasterDataInput,
  MasterDataResource,
  RawAdminMasterDataItem
} from '../model/types';

const mapMasterDataItem = (item: RawAdminMasterDataItem): AdminMasterDataItem => ({
  id: item.id,
  code: item.code ?? '',
  name: item.name ?? item.experience_level ?? item.experienceLevel ?? '',
  description: item.description ?? null,
  status: (item.status ?? 'active') as AdminMasterDataItem['status'],
  createdAt: item.created_at ?? item.createdAt ?? '',
  updatedAt: item.updated_at ?? item.updatedAt ?? ''
});

const normalizePayload = (input: AdminCreateMasterDataInput | AdminUpdateMasterDataInput) => {
  const payload = {
    code: input.code,
    name: input.name,
    description: input.description,
    status: (input as AdminUpdateMasterDataInput).status
  } as Record<string, unknown>;

  Object.keys(payload).forEach((key) => payload[key] === undefined && delete payload[key]);

  if (typeof payload.code === 'string') {
    payload.code = payload.code.trim();
  }

  if (typeof payload.name === 'string') {
    payload.name = payload.name.trim();
  }

  if (typeof payload.description === 'string') {
    const normalizedDescription = payload.description.trim();
    if (!normalizedDescription) {
      delete payload.description;
    } else {
      payload.description = normalizedDescription;
    }
  }

  return payload;
};

export const adminMasterDataApi = {
  list: async (resource: MasterDataResource, filters?: AdminMasterDataFilters): Promise<AdminMasterDataItem[]> => {
    const params = {
      search: filters?.search?.trim() || undefined,
      status: filters?.status || undefined
    };

    const { data } = await apiClient.get<ApiResponse<RawAdminMasterDataItem[]>>(`/admin/master-data/${resource}`, {
      params
    });

    return data.data.map(mapMasterDataItem);
  },

  create: async (resource: MasterDataResource, input: AdminCreateMasterDataInput): Promise<AdminMasterDataItem> => {
    const payload = normalizePayload(input);

    const { data } = await apiClient.post<ApiResponse<RawAdminMasterDataItem>>(`/admin/master-data/${resource}`, payload);
    return mapMasterDataItem(data.data);
  },

  update: async (resource: MasterDataResource, input: AdminUpdateMasterDataInput): Promise<AdminMasterDataItem> => {
    const payload = normalizePayload(input);

    const { data } = await apiClient.patch<ApiResponse<RawAdminMasterDataItem>>(
      `/admin/master-data/${resource}/${input.id}`,
      payload
    );

    return mapMasterDataItem(data.data);
  },

  deactivate: async (resource: MasterDataResource, id: string): Promise<AdminMasterDataItem> => {
    const { data } = await apiClient.delete<ApiResponse<RawAdminMasterDataItem>>(`/admin/master-data/${resource}/${id}`);
    return mapMasterDataItem(data.data);
  },

  listJobIndustries: async (filters?: AdminJobIndustryFilters): Promise<AdminJobIndustry[]> => {
    return adminMasterDataApi.list('job-industries', filters);
  },

  createJobIndustry: async (input: AdminCreateJobIndustryInput): Promise<AdminJobIndustry> => {
    return adminMasterDataApi.create('job-industries', input);
  },

  updateJobIndustry: async (input: AdminUpdateJobIndustryInput): Promise<AdminJobIndustry> => {
    return adminMasterDataApi.update('job-industries', input);
  },

  deactivateJobIndustry: async (id: string): Promise<AdminJobIndustry> => {
    return adminMasterDataApi.deactivate('job-industries', id);
  }
};
