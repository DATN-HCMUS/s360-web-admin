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
  HrJobModerationAppeal,
  GetCandidatesParams,
  CandidatesResponse,
  CandidateItem,
  CandidateUpdatableStatus
} from '../model/types';
import { mapCandidateItem, mapCandidatesResponse, mapJobQuestionsResponse, mapModerationLogsResponse } from '../model/mappers';

const HR_JOBS_BASE = '/admin/hr/jobs';
const HR_JOBS_MAX_LIMIT = 50;
type AnyRecord = Record<string, any>;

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
  type: (raw?.type ?? raw?.salary_type ?? 'negotiable') as HrJobListItem['salary']['type'],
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

const mapAiSummary = (raw: unknown): HrJobListItem['aiSummary'] => {
  if (!raw || typeof raw !== 'object') return null;
  const summary = raw as AnyRecord;
  const bullets = Array.isArray(summary.bullets) ? summary.bullets.map((item: unknown) => asString(item)).filter(Boolean) : [];
  if (bullets.length === 0) return null;
  return {
    highlight: asString(summary.highlight),
    bullets,
    mustHaveSkills: Array.isArray(summary.mustHaveSkills ?? summary.must_have_skills)
      ? (summary.mustHaveSkills ?? summary.must_have_skills).map((item: unknown) => asString(item)).filter(Boolean)
      : [],
    benefits: Array.isArray(summary.benefits) ? summary.benefits.map((item: unknown) => asString(item)).filter(Boolean) : [],
    salaryNote: asString(summary.salaryNote ?? summary.salary_note)
  };
};

const mapAiExtractedSkill = (raw: AnyRecord): NonNullable<HrJobListItem['aiExtractedSkills']>[number] => ({
  id: asString(raw.id ?? raw._id) || undefined,
  name: asString(raw.name),
  confidence: asNumber(raw.confidence),
  source: asString(raw.source) === 'job_function' ? 'job_function' : 'job_text',
  evidence: asString(raw.evidence) || undefined
});

// eslint-disable-next-line @typescript-eslint/no-unused-vars, no-unused-vars
const mapAiSummaryContent = (raw: AnyRecord | null | undefined): HrJobListItem['aiSummary'] => {
  if (!raw || typeof raw !== 'object') return null;

  const keyPoints = Array.isArray(raw.keyPoints ?? raw.key_points)
    ? ((raw.keyPoints ?? raw.key_points) as string[])
    : Array.isArray(raw.bullets)
      ? (raw.bullets as string[])
      : [];

  const translations =
    raw.translations && typeof raw.translations === 'object'
      ? Object.fromEntries(
          Object.entries(raw.translations as Record<string, AnyRecord>).map(([locale, value]) => {
            const localizedKeyPoints = Array.isArray(value.keyPoints ?? value.key_points)
              ? ((value.keyPoints ?? value.key_points) as string[])
              : Array.isArray(value.bullets)
                ? (value.bullets as string[])
                : [];
            return [
              locale,
              {
                highlight: asString(value.highlight) || undefined,
                summary: asString(value.summary) || undefined,
                keyPoints: localizedKeyPoints,
                bullets: Array.isArray(value.bullets) ? (value.bullets as string[]) : localizedKeyPoints,
                mustHaveSkills: Array.isArray(value.mustHaveSkills ?? value.must_have_skills)
                  ? ((value.mustHaveSkills ?? value.must_have_skills) as string[])
                  : [],
                benefits: Array.isArray(value.benefits) ? (value.benefits as string[]) : [],
                salaryNote: asString(value.salaryNote ?? value.salary_note) || undefined
              }
            ];
          })
        )
      : undefined;

  return {
    highlight: asString(raw.highlight) || undefined,
    summary: asString(raw.summary) || undefined,
    keyPoints,
    bullets: Array.isArray(raw.bullets) ? (raw.bullets as string[]) : keyPoints,
    mustHaveSkills: Array.isArray(raw.mustHaveSkills ?? raw.must_have_skills)
      ? ((raw.mustHaveSkills ?? raw.must_have_skills) as string[])
      : [],
    benefits: Array.isArray(raw.benefits) ? (raw.benefits as string[]) : [],
    salaryNote: asString(raw.salaryNote ?? raw.salary_note) || undefined,
    translations
  };
};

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
  aiSummary: mapAiSummary(raw.aiSummary ?? raw.ai_summary),
  aiSummaryStatus: asString(raw.aiSummaryStatus ?? raw.ai_summary_status) as HrJobListItem['aiSummaryStatus'],
  aiSummaryGeneratedAt: asString(raw.aiSummaryGeneratedAt ?? raw.ai_summary_generated_at) || undefined,
  aiSummaryError: asString(raw.aiSummaryError ?? raw.ai_summary_error) || null,
  aiExtractedSkills: Array.isArray(raw.aiExtractedSkills ?? raw.ai_extracted_skills)
    ? ((raw.aiExtractedSkills ?? raw.ai_extracted_skills) as AnyRecord[]).map(mapAiExtractedSkill)
    : [],
  applyCount: asNumber(raw.applyCount ?? raw.apply_count),
  viewCount: asNumber(raw.viewCount ?? raw.view_count),
  deadline: asString(raw.deadline),
  isActive: Boolean(raw.isActive ?? raw.is_active),
  createdAt: asString(raw.createdAt ?? raw.created_at),
  publishDate: asString(raw.publishDate ?? raw.publish_date)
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

const mapModerationAppeal = (raw: AnyRecord): HrJobModerationAppeal => ({
  id: asString(raw.id ?? raw._id),
  jobId: asString(raw.jobId ?? raw.job_id),
  companyId: asString(raw.companyId ?? raw.company_id),
  status: asString(raw.status) as HrJobModerationAppeal['status'],
  reason: asString(raw.reason),
  createdAt: asString(raw.createdAt ?? raw.created_at)
});

const mapJobPayload = <T extends HrJob | HrJobDetail | HrJobListItem>(raw: AnyRecord): T => mapJobCommon(raw) as T;

const mapIndustryFunctionMappings = (raw: unknown): NonNullable<FilterOptionsResponseData['taxonomy']>['industryFunctions'] => {
  if (!Array.isArray(raw)) return [];

  return raw
    .map((item) => {
      const row = (item ?? {}) as AnyRecord;
      const industryId = asString(row.industryId ?? row.industry_id ?? row.industryid);
      const functionId = asString(row.functionId ?? row.function_id ?? row.functionid);
      return { industryId, functionId };
    })
    .filter((item) => item.industryId && item.functionId);
};

const mapFunctionSkillMappings = (raw: unknown): NonNullable<FilterOptionsResponseData['taxonomy']>['functionSkills'] => {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      const row = (item ?? {}) as AnyRecord;
      const functionId = asString(row.functionId ?? row.function_id ?? row.functionid);
      const skillId = asString(row.skillId ?? row.skill_id ?? row.skillid);
      const type: 'core' | 'support' = asString(row.type) === 'core' ? 'core' : 'support';
      return { functionId, skillId, type };
    })
    .filter((item) => item.functionId && item.skillId);
};

const mapFilterTaxonomy = (raw: unknown): FilterOptionsResponseData['taxonomy'] => {
  if (!raw || typeof raw !== 'object') {
    return undefined;
  }
  const taxonomy = raw as AnyRecord;
  return {
    industryFunctions: mapIndustryFunctionMappings(taxonomy.industryFunctions ?? taxonomy.industry_functions),
    functionSkills: mapFunctionSkillMappings(taxonomy.functionSkills ?? taxonomy.function_skills)
  };
};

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

  getFilterOptions: async (): Promise<FilterOptionsResponseData> => {
    const { data } = await apiClient.get<ApiResponse<FilterOptionsResponseData>>('/jobs/filters/options');
    const payload = (data.data ?? {}) as AnyRecord;

    return {
      filters: Array.isArray(payload.filters) ? payload.filters : [],
      taxonomy: mapFilterTaxonomy(payload.taxonomy)
    };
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

  regenerateAiSummary: async (id: string): Promise<HrJobDetail> => {
    const { data } = await apiClient.post<ApiResponse<HrJobDetail>>(`${HR_JOBS_BASE}/${id}/ai-summary/regenerate`);
    return mapJobDetail(data.data as AnyRecord);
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

  createModerationAppeal: async ({ jobId, reason }: { jobId: string; reason: string }): Promise<HrJobModerationAppeal> => {
    const { data } = await apiClient.post<ApiResponse<any>>(`${HR_JOBS_BASE}/${jobId}/appeals`, {
      reason
    });
    return mapModerationAppeal((data as any).data ?? {});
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
    status,
    offerExpiresAt,
    note
  }: {
    jobId: string;
    applicationId: string;
    status: CandidateUpdatableStatus;
    offerExpiresAt?: string;
    note?: string;
  }): Promise<CandidateItem> => {
    const payload: Record<string, unknown> = { status };
    if (offerExpiresAt) payload.offerExpiresAt = offerExpiresAt;
    if (note && note.trim()) payload.note = note.trim();
    const { data } = await apiClient.patch<ApiResponse<any>>(`${HR_JOBS_BASE}/${jobId}/candidates/${applicationId}/status`, payload);
    return mapCandidateItem((data as any).data ?? {});
  },

  getApplicationResumeUrl: async (applicationId: string): Promise<{ presignedUrl: string; expiresAt: string; contentType: string }> => {
    const { data } = await apiClient.get<
      ApiResponse<{
        presigned_url?: string;
        presignedUrl?: string;
        expires_at?: string;
        expiresAt?: string;
        content_type?: string;
        contentType?: string;
      }>
    >(`/admin/hr/applications/${applicationId}/resume-url`);
    // TransformInterceptor converts camelCase → snake_case; handle both
    const result = (data as any).data ?? {};
    return {
      presignedUrl: result.presigned_url ?? result.presignedUrl ?? '',
      expiresAt: result.expires_at ?? result.expiresAt ?? '',
      contentType: result.content_type ?? result.contentType ?? 'application/pdf'
    };
  }
};
