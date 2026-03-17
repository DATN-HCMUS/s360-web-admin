import apiClient from 'shared/api/client';
import type {
  HrScholarshipCreateInput,
  HrScholarship,
  HrScholarshipApplicationsParams,
  HrScholarshipListParams,
  HrPaginatedResult,
  HrScholarshipApplicationItem,
  HrScholarshipListItem,
  HrScholarshipUpdateInput
} from '../model/types';

const HR_SCHOLARSHIPS_BASE = '/admin/hr/scholarships';

interface RawMeta {
  total?: number;
  per_page?: number;
  current_page?: number;
  total_pages?: number;
}

interface RawScholarshipRequirementObj {
  id?: string;
  title?: string;
}

type RawScholarshipRequirement = string | RawScholarshipRequirementObj;

interface RawScholarshipItem {
  id: string;
  title: string;
  company?: string;
  description?: string;
  amount?: number | string;
  amount_currency?: string;
  amountCurrency?: string;
  deadline: string;
  status: HrScholarship['status'];
  application_count?: number;
  applicationCount?: number;
  awarded_count?: number;
  awardedCount?: number;
  total_slots?: number;
  totalSlots?: number;
  min_g_p_a?: number;
  minGPA?: number;
  target_majors?: string[];
  targetMajors?: string[];
  requirements?: RawScholarshipRequirement[];
  benefits?: string[];
  created_at?: string;
  createdAt?: string;
  updated_at?: string;
  updatedAt?: string;
}

interface RawScholarshipListResponse {
  data?: RawScholarshipItem[];
  meta?: RawMeta;
}

interface RawScholarshipDetailResponse {
  data: RawScholarshipItem;
}

interface RawScholarshipStatsResponse {
  data?: {
    total_active?: number;
    total_applications?: number;
    total_awarded?: number;
    total_value?: number;
  };
}

interface RawApplicationItem {
  id: string;
  scholarship_id?: string;
  scholarshipId?: string;
  student_id?: string;
  studentId?: string;
  status: string;
  submitted_at?: string;
  submittedAt?: string;
  created_at?: string;
  createdAt?: string;
}

interface RawApplicationsResponse {
  data?: RawApplicationItem[];
  meta?: RawMeta;
}

interface RawMutationResponse<T> {
  data: T;
}

const normalizeApplicationStatus = (status: string): HrScholarshipApplicationItem['status'] => {
  if (status === 'reviewing' || status === 'under_review') return 'under_review';
  if (status === 'approved') return 'approved';
  if (status === 'rejected') return 'rejected';
  return 'submitted';
};

const mapSortField = (sort?: HrScholarshipListParams['sort']) => {
  if (!sort) return undefined;

  // Backend expects camelCase query key values: createdAt | deadline | amount
  return sort;
};

const mapScholarshipListItem = (item: RawScholarshipItem): HrScholarshipListItem => ({
  id: item.id,
  title: item.title,
  company: item.company || '',
  description: item.description || '',
  amount: Number(item.amount || 0),
  deadline: item.deadline,
  status: item.status,
  applicationCount: item.application_count || item.applicationCount || 0,
  awardedCount: item.awarded_count || item.awardedCount || 0,
  totalSlots: item.total_slots || item.totalSlots || 1,
  minGPA: item.min_g_p_a || item.minGPA || 0,
  targetMajors: item.target_majors || item.targetMajors || [],
  requirements: Array.isArray(item.requirements)
    ? item.requirements.map((req) => (typeof req === 'string' ? req : req.title)).filter((v): v is string => Boolean(v))
    : [],
  benefits: item.benefits || [],
  createdAt: item.created_at || item.createdAt
});

const mapScholarshipDetail = (item: RawScholarshipItem): HrScholarship => ({
  id: item.id,
  title: item.title,
  company: item.company || '',
  description: item.description || '',
  amount: Number(item.amount || 0),
  amountCurrency: item.amount_currency || item.amountCurrency || 'VND',
  deadline: item.deadline,
  status: item.status,
  applicationCount: item.application_count || item.applicationCount || 0,
  awardedCount: item.awarded_count || item.awardedCount || 0,
  totalSlots: item.total_slots || item.totalSlots || 1,
  minGPA: item.min_g_p_a || item.minGPA || 0,
  targetMajors: item.target_majors || item.targetMajors || [],
  requirements: Array.isArray(item.requirements)
    ? item.requirements.map((req) => (typeof req === 'string' ? req : req?.title)).filter((v): v is string => Boolean(v))
    : [],
  benefits: item.benefits || [],
  createdAt: item.created_at || item.createdAt,
  updatedAt: item.updated_at || item.updatedAt || item.created_at || item.createdAt
});

export const hrScholarshipsApi = {
  getList: async (params: HrScholarshipListParams = {}): Promise<HrPaginatedResult<HrScholarshipListItem>> => {
    const { data } = await apiClient.get<RawScholarshipListResponse>(HR_SCHOLARSHIPS_BASE, {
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
    const { data } = await apiClient.get<RawScholarshipDetailResponse>(`${HR_SCHOLARSHIPS_BASE}/${id}`);
    return mapScholarshipDetail(data.data);
  },

  getStats: async () => {
    const { data } = await apiClient.get<RawScholarshipStatsResponse>(`${HR_SCHOLARSHIPS_BASE}/stats/summary`);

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

    const { data } = await apiClient.post<RawMutationResponse<HrScholarship>>(HR_SCHOLARSHIPS_BASE, body);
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

    const { data } = await apiClient.put<RawMutationResponse<HrScholarship>>(`${HR_SCHOLARSHIPS_BASE}/${id}`, body);
    return data.data;
  },

  remove: async (id: string) => {
    if (!id || id.trim() === '') {
      throw new Error('Invalid scholarship ID');
    }

    const { data } = await apiClient.delete<RawMutationResponse<void>>(`${HR_SCHOLARSHIPS_BASE}/${id}`);
    return data.data;
  },

  duplicate: async (id: string) => {
    const { data } = await apiClient.post<RawMutationResponse<HrScholarship>>(`${HR_SCHOLARSHIPS_BASE}/${id}/duplicate`, {});
    return data.data;
  },

  getApplications: async (
    id: string,
    params: HrScholarshipApplicationsParams = {}
  ): Promise<HrPaginatedResult<HrScholarshipApplicationItem>> => {
    const { data } = await apiClient.get<RawApplicationsResponse>(`${HR_SCHOLARSHIPS_BASE}/${id}/applications`, {
      params: {
        page: params.page || 1,
        limit: params.limit || 10,
        ...(params.status && { status: params.status })
      }
    });

    const applicationItems = Array.isArray(data?.data) ? data.data : [];

    return {
      items: applicationItems.map(
        (item: RawApplicationItem): HrScholarshipApplicationItem => ({
          id: item.id,
          scholarshipId: item.scholarship_id || item.scholarshipId,
          studentId: item.student_id || item.studentId,
          status: normalizeApplicationStatus(item.status),
          submittedAt: item.submitted_at || item.submittedAt || item.created_at || item.createdAt
        })
      ),
      total: data?.meta?.total || 0,
      perPage: data?.meta?.per_page || params.limit || 10,
      currentPage: data?.meta?.current_page || params.page || 1,
      totalPages: data?.meta?.total_pages || 1
    };
  }
};

