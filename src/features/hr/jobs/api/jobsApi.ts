/* eslint-disable @typescript-eslint/no-explicit-any */
import apiClient from 'shared/api/client';
import type { ApiResponse } from 'shared/types/common';
import type {
  FilterOptionsResponseData,
  HrJob,
  HrJobCreateInput,
  HrJobDetail,
  HrJobFilterParams,
  HrJobListItem,
  HrJobModerationLogsResponse,
  HrJobQuestionsResponse,
  HrJobQuestionsUpsertInput,
  HrJobStatusCounts,
  HrJobStatusUpdate,
  HrJobUpdateInput,
  GetCandidatesParams,
  CandidatesResponse,
  CandidateItem,
  CandidateStatus
} from '../model/types';
import { mapCandidateItem, mapCandidatesResponse, mapJobQuestionsResponse, mapModerationLogsResponse } from '../model/mappers';

const HR_JOBS_BASE = '/admin/hr/jobs';
const HR_JOBS_MAX_LIMIT = 50;

type AnyRecord = Record<string, any>;

interface UploadImageResult {
  url: string;
  key: string;
  bucket: string;
  originalName: string;
  size: number;
  mimetype: string;
}

const asString = (value: unknown): string => (typeof value === 'string' ? value : '');

const asNumber = (value: unknown): number => {
  if (typeof value === 'number') return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
};

const mapIdAndName = (value: unknown): { id: string; name: string } | null => {
  if (!value || typeof value !== 'object') return null;

  const ref = value as AnyRecord;
  const id = asString(ref.id ?? ref._id ?? ref.value);
  const name = asString(ref.name ?? ref.label);

  return id || name ? { id, name } : null;
};

const mapJobCompany = (raw: AnyRecord | null | undefined): HrJobListItem['company'] => ({
  id: asString(raw?.id ?? raw?._id),
  name: asString(raw?.name),
  description: asString(raw?.description),
  logoUrl: asString(raw?.logoUrl ?? raw?.logo_url),
  contactEmail: asString(raw?.contactEmail ?? raw?.contact_email),
  contactPhone: asString(raw?.contactPhone ?? raw?.contact_phone),
  websiteUrl: asString(raw?.websiteUrl ?? raw?.website_url),
  isVerified: Boolean(raw?.isVerified ?? raw?.is_verified),
  employeeCount: asString(raw?.employeeCount ?? raw?.employee_count),
  followerCount: asNumber(raw?.followerCount ?? raw?.follower_count),
  jobIndustry: asString(raw?.jobIndustry ?? raw?.job_industry)
});

const mapJobLocation = (raw: AnyRecord | null | undefined): HrJobListItem['location'] => ({
  province: {
    id: asString(raw?.province?.id ?? raw?.province_id),
    name: asString(raw?.province?.name ?? raw?.province_name)
  },
  ward: raw?.ward
    ? {
        id: asString(raw?.ward?.id ?? raw?.ward_id),
        name: asString(raw?.ward?.name ?? raw?.ward_name)
      }
    : undefined,
  address: asString(raw?.address)
});

const mapJobSalary = (raw: AnyRecord | null | undefined): HrJobListItem['salary'] => ({
  min: raw?.min ?? raw?.salary_min ?? 0,
  max: raw?.max ?? raw?.salary_max ?? 0,
  currency: {
    id: asString(raw?.currency?.id ?? raw?.currency_id),
    code: asString(raw?.currency?.code ?? raw?.currency_code),
    symbol: asString(raw?.currency?.symbol ?? raw?.currency_symbol)
  }
});

const mapJobSkill = (raw: AnyRecord): HrJobListItem['skills'][number] => ({
  id: asString(raw.id ?? raw._id),
  name: asString(raw.name)
});

const mapJobCommon = (raw: AnyRecord) => ({
  id: asString(raw.id ?? raw._id),
  title: asString(raw.title),
  status: asString(raw.status) as HrJobListItem['status'],
  company: mapJobCompany((raw.company ?? {}) as AnyRecord),
  jobType: asString(raw.jobType ?? raw.job_type),
  location: mapJobLocation((raw.location ?? {}) as AnyRecord),
  salary: mapJobSalary((raw.salary ?? {}) as AnyRecord),
  jobIndustry: mapIdAndName(raw.jobIndustry ?? raw.job_industry),
  jobFunction: mapIdAndName(raw.jobFunction ?? raw.job_function),
  jobExperienceLevel: mapIdAndName(raw.jobExperienceLevel ?? raw.job_experience_level),
  skills: Array.isArray(raw.skills) ? raw.skills.map(mapJobSkill) : [],
  applyCount: asNumber(raw.applyCount ?? raw.apply_count),
  deadline: asString(raw.deadline),
  isActive: Boolean(raw.isActive ?? raw.is_active),
  createdAt: asString(raw.createdAt ?? raw.created_at),
  publishDate: asString(raw.publishDate ?? raw.publish_date),
  images: Array.isArray(raw.images)
    ? raw.images
        .filter((image): image is string => typeof image === 'string')
        .map((image) => image.trim())
        .filter(Boolean)
    : []
});

const mapJobListItem = (raw: AnyRecord): HrJobListItem => mapJobCommon(raw) as HrJobListItem;

const mapJobDetail = (raw: AnyRecord): HrJobDetail => ({
  ...(mapJobCommon(raw) as HrJobDetail),
  description: asString(raw.description),
  requirements: asString(raw.requirements),
  benefits: asString(raw.benefits),
  applicationMethod: asString(raw.applicationMethod ?? raw.application_method),
  applicationUrl: asString(raw.applicationUrl ?? raw.application_url) || undefined,
  applicationEmail: asString(raw.applicationEmail ?? raw.application_email) || undefined,
  updatedAt: asString(raw.updatedAt ?? raw.updated_at),
  isApplied: typeof raw.isApplied === 'boolean' ? raw.isApplied : raw.is_applied
});

const mapJobPayload = <T extends HrJob | HrJobDetail | HrJobListItem>(raw: AnyRecord): T => mapJobCommon(raw) as T;

export const hrJobsApi = {
  getList: async (params: HrJobFilterParams): Promise<{ jobs: HrJobListItem[] }> => {
    const normalizedLimit =
      typeof params.limit === 'number' && Number.isFinite(params.limit)
        ? Math.min(Math.max(1, params.limit), HR_JOBS_MAX_LIMIT)
        : params.limit;

    const { data } = await apiClient.get<ApiResponse<{ jobs: HrJobListItem[] }>>(HR_JOBS_BASE, {
      params: {
        page: params.page,
        limit: normalizedLimit,
        search: params.search,
        status: params.status,
        sort_by: params.sortBy,
        sort_order: params.sortOrder
      }
    });
    return { jobs: (data.data?.jobs ?? []).map((job: AnyRecord) => mapJobListItem(job)) };
  },

  getDetail: async (id: string): Promise<HrJobDetail> => {
    const { data } = await apiClient.get<ApiResponse<HrJobDetail>>(`${HR_JOBS_BASE}/${id}`);
    return mapJobDetail(data.data as AnyRecord);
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
    return mapJobPayload<HrJob>(data.data as AnyRecord);
  },

  update: async ({ id, jobData }: { id: string; jobData: HrJobUpdateInput }): Promise<HrJob> => {
    const { data } = await apiClient.put<ApiResponse<HrJob>>(`${HR_JOBS_BASE}/${id}`, jobData);
    return mapJobPayload<HrJob>(data.data as AnyRecord);
  },

  remove: async (id: string): Promise<ApiResponse<void>> => {
    const { data } = await apiClient.delete<ApiResponse<void>>(`${HR_JOBS_BASE}/${id}`);
    return data;
  },

  duplicate: async (id: string): Promise<HrJob> => {
    const { data } = await apiClient.post<ApiResponse<HrJob>>(`${HR_JOBS_BASE}/${id}/duplicate`);
    return mapJobPayload<HrJob>(data.data as AnyRecord);
  },

  updateStatus: async ({ id, status, reason }: { id: string; status: HrJobStatusUpdate; reason?: string }): Promise<HrJob> => {
    const { data } = await apiClient.patch<ApiResponse<HrJob>>(`${HR_JOBS_BASE}/${id}/status`, { status, reason });
    return data.data;
  },

  publishNow: async (id: string): Promise<HrJob> => {
    const { data } = await apiClient.post<ApiResponse<HrJob>>(`${HR_JOBS_BASE}/${id}/publish-now`);
    return mapJobPayload<HrJob>(data.data as AnyRecord);
  },

  uploadJobImage: async ({ file, subfolder = 'jobs' }: { file: File; subfolder?: string }): Promise<UploadImageResult> => {
    const formData = new FormData();
    formData.append('file', file);

    const { data } = await apiClient.post(`/admin/hr/upload/image?type=public&subfolder=${encodeURIComponent(subfolder)}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    return ((data?.data ?? data) as UploadImageResult) ?? ({} as UploadImageResult);
  },

  getQuestions: async (jobId: string): Promise<HrJobQuestionsResponse> => {
    const { data } = await apiClient.get<ApiResponse<any>>(`${HR_JOBS_BASE}/${jobId}/questions`);
    return mapJobQuestionsResponse((data as any).data ?? {}, jobId);
  },

  upsertQuestions: async ({ jobId, payload }: { jobId: string; payload: HrJobQuestionsUpsertInput }): Promise<HrJobQuestionsResponse> => {
    const { data } = await apiClient.put<ApiResponse<any>>(`${HR_JOBS_BASE}/${jobId}/questions`, payload);
    return mapJobQuestionsResponse((data as any).data ?? {}, jobId);
  },

  getModerationLogs: async (jobId: string): Promise<HrJobModerationLogsResponse> => {
    const { data } = await apiClient.get<ApiResponse<any>>(`${HR_JOBS_BASE}/${jobId}/moderation-logs`);
    return mapModerationLogsResponse((data as any).data ?? {}, jobId);
  },

  getCandidates: async (jobId: string, params?: GetCandidatesParams): Promise<{ data: CandidatesResponse; meta: any }> => {
    const { data } = await apiClient.get<ApiResponse<any>>(`${HR_JOBS_BASE}/${jobId}/candidates`, { params });

    const payload = ((data as any)?.data ?? {}) as Record<string, any>;

    return {
      data: mapCandidatesResponse(payload, jobId),
      meta: (data as any).meta
    };
  },

  retryAiScoring: async (applicationId: string): Promise<void> => {
    await apiClient.post(`/admin/applications/${applicationId}/retry-ai`);
  },

  updateCandidateStatus: async ({
    jobId,
    applicationId,
    status
  }: {
    jobId: string;
    applicationId: string;
    status: CandidateStatus;
  }): Promise<CandidateItem> => {
    const { data } = await apiClient.patch<ApiResponse<any>>(`${HR_JOBS_BASE}/${jobId}/candidates/${applicationId}/status`, { status });

    return mapCandidateItem((data as any).data ?? {});
  }
};
