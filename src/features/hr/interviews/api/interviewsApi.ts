import apiClient from 'shared/api/client';
import type { ApiResponse } from 'shared/types/common';
import type {
  CreateInterviewPayload,
  GenerateSlotsPayload,
  InterviewItem,
  InterviewListParams,
  InterviewStats,
  UpdateInterviewPayload
} from '../model/types';

const HR_INTERVIEWS_BASE = '/admin/hr/interviews';
const HR_INTERVIEWS_MAX_LIMIT = 100;

type AnyRecord = Record<string, unknown>;

interface InterviewListMeta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
}

type ListEnvelope = ApiResponse<InterviewItem[]> & { meta?: InterviewListMeta };

const asStringOrNull = (value: unknown): string | null => {
  if (typeof value === 'string') return value;
  return value == null ? null : String(value);
};

const asString = (value: unknown): string => {
  if (typeof value === 'string') return value;
  return value == null ? '' : String(value);
};

const asNumber = (value: unknown): number => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
};

const asStringArray = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];

  return value.map((item) => (typeof item === 'string' ? item : item == null ? '' : String(item))).filter((item) => item.length > 0);
};

const mapInterviewCandidate = (raw: AnyRecord | null | undefined): InterviewItem['candidate'] => {
  if (!raw) return null;

  return {
    applicationId: asString(raw.applicationId ?? raw.application_id),
    userId: asStringOrNull(raw.userId ?? raw.user_id),
    fullName: asStringOrNull(raw.fullName ?? raw.full_name),
    email: asStringOrNull(raw.email),
    avatarUrl: asStringOrNull(raw.avatarUrl ?? raw.avatar_url),
    status: asString(raw.status)
  };
};

const mapInterviewJob = (raw: AnyRecord | null | undefined): InterviewItem['job'] => {
  if (!raw) return null;

  return {
    id: asString(raw.id),
    title: asString(raw.title)
  };
};

const mapInterviewItem = (raw: AnyRecord): InterviewItem => ({
  locationType: (raw.locationType ?? raw.location_type ?? raw.mode ?? 'online') as InterviewItem['locationType'],
  id: asString(raw.id),
  companyId: asString(raw.companyId ?? raw.company_id),
  jobId: asStringOrNull(raw.jobId ?? raw.job_id),
  applicationId: asStringOrNull(raw.applicationId ?? raw.application_id),
  title: asString(raw.title),
  startAt: asString(raw.startAt ?? raw.start_at),
  endAt: asString(raw.endAt ?? raw.end_at),
  durationMinutes: asNumber(raw.durationMinutes ?? raw.duration_minutes),
  interviewerIds: asStringArray(raw.interviewerIds ?? raw.interviewer_ids),
  mode: (raw.locationType ?? raw.location_type ?? raw.mode ?? 'online') as InterviewItem['mode'],
  status: (raw.status ?? 'pending_confirmation') as InterviewItem['status'],
  locationDetail: asStringOrNull(raw.locationDetail ?? raw.location_detail),
  location: asStringOrNull(raw.location),
  meetingUrl: asStringOrNull(raw.meetingUrl ?? raw.meeting_url),
  rescheduleCount: asNumber(raw.rescheduleCount ?? raw.reschedule_count),
  responseDeadline: asStringOrNull(raw.responseDeadline ?? raw.response_deadline),
  cancelReason: asStringOrNull(raw.cancelReason ?? raw.cancel_reason),
  interviewerName: asStringOrNull(raw.interviewerName ?? raw.interviewer_name),
  interviewerEmail: asStringOrNull(raw.interviewerEmail ?? raw.interviewer_email),
  note: asStringOrNull(raw.note),
  createdAt: asString(raw.createdAt ?? raw.created_at),
  updatedAt: asString(raw.updatedAt ?? raw.updated_at),
  job: mapInterviewJob(raw.job as AnyRecord | null | undefined),
  candidate: mapInterviewCandidate(raw.candidate as AnyRecord | null | undefined)
});

const mapInterviewStats = (raw: AnyRecord | null | undefined): InterviewStats => ({
  openSlots: asNumber(raw?.openSlots ?? raw?.open_slots),
  booked: asNumber(raw?.booked),
  completed: asNumber(raw?.completed),
  upcoming: asNumber(raw?.upcoming)
});

export const hrInterviewsApi = {
  getList: async (params?: InterviewListParams): Promise<{ data: InterviewItem[]; meta?: InterviewListMeta }> => {
    const normalizedParams = {
      ...params,
      page: typeof params?.page === 'number' && Number.isFinite(params.page) ? Math.max(1, params.page) : params?.page,
      limit:
        typeof params?.limit === 'number' && Number.isFinite(params.limit)
          ? Math.min(Math.max(1, params.limit), HR_INTERVIEWS_MAX_LIMIT)
          : params?.limit
    };

    const { data } = await apiClient.get<ListEnvelope>(HR_INTERVIEWS_BASE, {
      params: normalizedParams
    });

    const payload = ((data.data ?? []) as unknown as AnyRecord[]).map((item) => mapInterviewItem(item));

    return {
      data: payload,
      meta: data.meta
    };
  },

  getStats: async (): Promise<InterviewStats> => {
    const { data } = await apiClient.get<ApiResponse<InterviewStats>>(`${HR_INTERVIEWS_BASE}/stats`);

    return mapInterviewStats(data.data as unknown as AnyRecord);
  },

  getDetail: async (id: string): Promise<InterviewItem> => {
    const { data } = await apiClient.get<ApiResponse<InterviewItem>>(`${HR_INTERVIEWS_BASE}/${id}`);

    return mapInterviewItem((data.data ?? {}) as unknown as AnyRecord);
  },

  create: async (payload: CreateInterviewPayload): Promise<InterviewItem> => {
    const { data } = await apiClient.post<ApiResponse<InterviewItem>>(HR_INTERVIEWS_BASE, payload);

    return mapInterviewItem((data.data ?? {}) as unknown as AnyRecord);
  },

  update: async (id: string, payload: UpdateInterviewPayload): Promise<InterviewItem> => {
    const { data } = await apiClient.patch<ApiResponse<InterviewItem>>(`${HR_INTERVIEWS_BASE}/${id}`, payload);

    return mapInterviewItem((data.data ?? {}) as unknown as AnyRecord);
  },

  remove: async (id: string): Promise<void> => {
    await apiClient.delete(`${HR_INTERVIEWS_BASE}/${id}`);
  },

  generateSlots: async (payload: GenerateSlotsPayload): Promise<InterviewItem[]> => {
    const { data } = await apiClient.post<ApiResponse<InterviewItem[]>>(`${HR_INTERVIEWS_BASE}/generate-slots`, payload);

    return ((data.data ?? []) as unknown as AnyRecord[]).map((item) => mapInterviewItem(item));
  }
};
