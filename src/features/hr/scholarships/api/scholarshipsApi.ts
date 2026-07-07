import apiClient from 'shared/api/client';
import type {
  HrApplicationActionStatus,
  HrScholarshipCreateInput,
  HrScholarship,
  HrScholarshipApplicationsParams,
  HrScholarshipApplicationDetail,
  HrScholarshipListParams,
  HrPaginatedResult,
  HrScholarshipApplicationItem,
  HrScholarshipListItem,
  HrScholarshipUpdateInput
} from '../model/types';
import {
  extractScholarshipDetailItem,
  mapApplicationDetail,
  mapApplicationListItem,
  mapScholarshipDetail,
  mapScholarshipListItem,
  mapSortField,
  type RawApplicationItem,
  type RawContractResponse,
  type RawScholarshipItem,
  type RawScholarshipStatsResponse
} from './scholarshipsMappers';

const HR_SCHOLARSHIPS_BASE = '/admin/hr/scholarships';

export const hrScholarshipsApi = {
  getList: async (params: HrScholarshipListParams = {}): Promise<HrPaginatedResult<HrScholarshipListItem>> => {
    const { data } = await apiClient.get<RawContractResponse<RawScholarshipItem[]>>(HR_SCHOLARSHIPS_BASE, {
      params: {
        page: params.page || 1,
        limit: params.limit || 10,
        ...(params.search && { search: params.search }),
        ...(params.status && params.status !== 'all' && { status: params.status }),
        ...(params.sort && { sort: mapSortField(params.sort) }),
        ...(params.order && { order: params.order })
      }
    });

    const scholarships = Array.isArray(data?.data) ? data.data : [];

    return {
      items: scholarships.map(mapScholarshipListItem),
      total: data?.meta?.total || scholarships.length,
      perPage: data?.meta?.per_page || params.limit || 10,
      currentPage: data?.meta?.current_page || params.page || 1,
      totalPages: data?.meta?.total_pages || 1
    };
  },

  getDetail: async (id: string): Promise<HrScholarship> => {
    const { data } = await apiClient.get<RawContractResponse<RawScholarshipItem | RawScholarshipItem[]>>(`${HR_SCHOLARSHIPS_BASE}/${id}`);
    const detailItem = extractScholarshipDetailItem(data, id);
    return mapScholarshipDetail(detailItem);
  },

  getStats: async () => {
    const { data } = await apiClient.get<RawContractResponse<RawScholarshipStatsResponse['data']>>(`${HR_SCHOLARSHIPS_BASE}/stats/summary`);

    return {
      totalActive: data.data?.total_active || 0,
      totalApplications: data.data?.total_applications || 0,
      totalAwarded: data.data?.total_awarded || 0,
      totalValue: data.data?.total_value || 0
    };
  },

  create: async (payload: HrScholarshipCreateInput) => {
    const body = { ...payload } as Record<string, unknown>;

    if (!body.company || String(body.company).trim() === '') {
      delete body.company;
    }

    if (!body.amountCurrency || String(body.amountCurrency).trim() === '') {
      body.amountCurrency = 'VND';
    }

    const { data } = await apiClient.post<RawContractResponse<HrScholarship>>(HR_SCHOLARSHIPS_BASE, body);
    return data.data;
  },

  update: async (id: string, payload: HrScholarshipUpdateInput) => {
    const updatePayload = payload;

    const body: Record<string, unknown> = {};

    if (updatePayload.title !== undefined && updatePayload.title !== null) body.title = updatePayload.title;
    if (updatePayload.company !== undefined && updatePayload.company !== null && String(updatePayload.company).trim() !== '') {
      body.company = updatePayload.company;
    }
    if (updatePayload.description !== undefined && updatePayload.description !== null) body.description = updatePayload.description;
    if (updatePayload.amount !== undefined && updatePayload.amount !== null) body.amount = Number(updatePayload.amount);
    if (updatePayload.amountCurrency !== undefined && updatePayload.amountCurrency !== null)
      body.amountCurrency = updatePayload.amountCurrency;
    if (updatePayload.deadline !== undefined && updatePayload.deadline !== null) body.deadline = updatePayload.deadline;
    if (updatePayload.status !== undefined && updatePayload.status !== null) body.status = updatePayload.status;
    if (updatePayload.totalSlots !== undefined && updatePayload.totalSlots !== null) body.totalSlots = Number(updatePayload.totalSlots);
    if (updatePayload.minGPA !== undefined && updatePayload.minGPA !== null) body.minGPA = Number(updatePayload.minGPA);
    if (updatePayload.targetMajors !== undefined && Array.isArray(updatePayload.targetMajors))
      body.targetMajors = updatePayload.targetMajors;
    if (updatePayload.requirements !== undefined && Array.isArray(updatePayload.requirements))
      body.requirements = updatePayload.requirements;
    if (updatePayload.benefits !== undefined && Array.isArray(updatePayload.benefits)) body.benefits = updatePayload.benefits;

    const { data } = await apiClient.put<RawContractResponse<HrScholarship>>(`${HR_SCHOLARSHIPS_BASE}/${id}`, body);
    return data.data;
  },

  remove: async (id: string) => {
    if (!id || id.trim() === '') {
      throw new Error('Invalid scholarship ID');
    }

    const { data } = await apiClient.delete<RawContractResponse<void>>(`${HR_SCHOLARSHIPS_BASE}/${id}`);
    return data.data;
  },

  duplicate: async (id: string) => {
    const { data } = await apiClient.post<RawContractResponse<HrScholarship>>(`${HR_SCHOLARSHIPS_BASE}/${id}/duplicate`, {});
    return data.data;
  },

  getApplications: async (
    id: string,
    params: HrScholarshipApplicationsParams = {}
  ): Promise<HrPaginatedResult<HrScholarshipApplicationItem>> => {
    const { data } = await apiClient.get<RawContractResponse<RawApplicationItem[]>>(`${HR_SCHOLARSHIPS_BASE}/${id}/applications`, {
      params: {
        page: params.page || 1,
        limit: params.limit || 10,
        ...(params.status && { status: params.status })
      }
    });

    const applicationItems = Array.isArray(data?.data) ? data.data : [];

    return {
      items: applicationItems.map((item: RawApplicationItem): HrScholarshipApplicationItem => mapApplicationListItem(item)),
      total: data?.meta?.total || 0,
      perPage: data?.meta?.per_page || params.limit || 10,
      currentPage: data?.meta?.current_page || params.page || 1,
      totalPages: data?.meta?.total_pages || 1
    };
  },

  getApplicationDetail: async (scholarshipId: string, applicationId: string): Promise<HrScholarshipApplicationDetail> => {
    const { data } = await apiClient.get<RawContractResponse<RawApplicationItem>>(
      `${HR_SCHOLARSHIPS_BASE}/${scholarshipId}/applications/${applicationId}`
    );

    return mapApplicationDetail(data?.data || ({} as RawApplicationItem));
  },

  updateApplicationStatus: async (
    scholarshipId: string,
    applicationId: string,
    payload: { status: HrApplicationActionStatus; feedback?: string }
  ): Promise<HrScholarshipApplicationDetail> => {
    const body: { status: HrApplicationActionStatus; feedback?: string } = {
      status: payload.status
    };

    if (payload.feedback !== undefined) {
      body.feedback = payload.feedback;
    }

    const { data } = await apiClient.patch<RawContractResponse<RawApplicationItem>>(
      `${HR_SCHOLARSHIPS_BASE}/${scholarshipId}/applications/${applicationId}/status`,
      body
    );

    return mapApplicationDetail(data?.data || ({} as RawApplicationItem));
  },

  uploadImage: async (id: string, file: File, uploadType: 'public' | 'private' | 'user' = 'public'): Promise<HrScholarship> => {
    const formData = new FormData();
    formData.append('file', file);

    const { data } = await apiClient.post<RawContractResponse<HrScholarship>>(`${HR_SCHOLARSHIPS_BASE}/${id}/upload/image`, formData, {
      params: {
        type: uploadType
      },
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return data.data;
  }
};
