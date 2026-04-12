import apiClient from 'shared/api/client';
import type { ApiResponse } from 'shared/types/common';
import type {
  AdminCreateFunctionSkillInput,
  AdminCreateIndustryFunctionInput,
  AdminCreateJobIndustryInput,
  AdminCreateMasterDataInput,
  AdminFunctionSkillFilters,
  AdminFunctionSkillMapping,
  AdminIndustryFunctionFilters,
  AdminIndustryFunctionMapping,
  AdminJobIndustry,
  AdminJobIndustryFilters,
  AdminMasterDataRef,
  AdminMasterDataFilters,
  AdminMasterDataItem,
  AdminUpdateFunctionSkillInput,
  AdminUpdateJobIndustryInput,
  AdminUpdateMasterDataInput,
  MasterDataResource,
  RawAdminFunctionSkillMapping,
  RawAdminIndustryFunctionMapping,
  RawAdminMasterDataRef,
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

const mapMasterDataRef = (item?: RawAdminMasterDataRef | null): AdminMasterDataRef | null => {
  if (!item?.id) return null;

  return {
    id: item.id,
    code: item.code ?? '',
    name: item.name ?? '',
    status: item.status
  };
};

const mapIndustryFunctionMapping = (item: RawAdminIndustryFunctionMapping): AdminIndustryFunctionMapping => ({
  id: item.id,
  industryId: item.industryId ?? item.industry_id ?? item.industry?.id ?? '',
  functionId: item.functionId ?? item.function_id ?? item.jobFunction?.id ?? item.job_function?.id ?? '',
  industry: mapMasterDataRef(item.industry),
  jobFunction: mapMasterDataRef(item.jobFunction ?? item.job_function),
  createdAt: item.created_at ?? item.createdAt ?? '',
  updatedAt: item.updated_at ?? item.updatedAt ?? ''
});

const mapFunctionSkillMapping = (item: RawAdminFunctionSkillMapping): AdminFunctionSkillMapping => ({
  id: item.id,
  functionId: item.functionId ?? item.function_id ?? item.jobFunction?.id ?? item.job_function?.id ?? '',
  skillId: item.skillId ?? item.skill_id ?? item.skill?.id ?? '',
  type: item.type ?? 'support',
  jobFunction: mapMasterDataRef(item.jobFunction ?? item.job_function),
  skill: mapMasterDataRef(item.skill),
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

  listIndustryFunctions: async (filters?: AdminIndustryFunctionFilters): Promise<AdminIndustryFunctionMapping[]> => {
    const params = {
      industryId: filters?.industryId || undefined,
      functionId: filters?.functionId || undefined,
      search: filters?.search?.trim() || undefined
    };

    const { data } = await apiClient.get<ApiResponse<RawAdminIndustryFunctionMapping[]>>('/admin/master-data/industry-functions', {
      params
    });

    return data.data.map(mapIndustryFunctionMapping);
  },

  createIndustryFunction: async (input: AdminCreateIndustryFunctionInput): Promise<AdminIndustryFunctionMapping> => {
    const { data } = await apiClient.post<ApiResponse<RawAdminIndustryFunctionMapping>>('/admin/master-data/industry-functions', input);
    return mapIndustryFunctionMapping(data.data);
  },

  deleteIndustryFunction: async (mappingId: string): Promise<void> => {
    await apiClient.delete(`/admin/master-data/industry-functions/${mappingId}`);
  },

  listFunctionSkills: async (filters?: AdminFunctionSkillFilters): Promise<AdminFunctionSkillMapping[]> => {
    const params = {
      functionId: filters?.functionId || undefined,
      skillId: filters?.skillId || undefined,
      type: filters?.type || undefined,
      search: filters?.search?.trim() || undefined
    };

    const { data } = await apiClient.get<ApiResponse<RawAdminFunctionSkillMapping[]>>('/admin/master-data/function-skills', {
      params
    });

    return data.data.map(mapFunctionSkillMapping);
  },

  createFunctionSkill: async (input: AdminCreateFunctionSkillInput): Promise<AdminFunctionSkillMapping> => {
    const { data } = await apiClient.post<ApiResponse<RawAdminFunctionSkillMapping>>('/admin/master-data/function-skills', input);
    return mapFunctionSkillMapping(data.data);
  },

  updateFunctionSkill: async (input: AdminUpdateFunctionSkillInput): Promise<AdminFunctionSkillMapping> => {
    const { data } = await apiClient.patch<ApiResponse<RawAdminFunctionSkillMapping>>(
      `/admin/master-data/function-skills/${input.id}`,
      { type: input.type }
    );

    return mapFunctionSkillMapping(data.data);
  },

  deleteFunctionSkill: async (mappingId: string): Promise<void> => {
    await apiClient.delete(`/admin/master-data/function-skills/${mappingId}`);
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
