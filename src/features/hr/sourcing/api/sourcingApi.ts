import apiClient from 'shared/api/client';
import type { ApiResponse } from 'shared/types/common';
import type { SourcingSearchParams, SourcingSearchResult, RevealContactResult, SourcingCandidate } from '../model/types';

/* eslint-disable @typescript-eslint/no-explicit-any */
type AnyRecord = Record<string, any>;

const mapCandidate = (raw: AnyRecord): SourcingCandidate => ({
  userId: (raw.user_id ?? raw.userId ?? '') as string,
  fullName: (raw.full_name ?? raw.fullName ?? null) as string | null,
  avatarUrl: (raw.avatar_url ?? raw.avatarUrl ?? null) as string | null,
  headline: (raw.headline ?? null) as string | null,
  matchScore: raw.ai_match_score != null ? Number(raw.ai_match_score) : null,
  matchReasonSummary: (raw.match_reason_summary ?? raw.matchReasonSummary ?? null) as string | null,
  matchedSkills: Array.isArray(raw.matched_skills ?? raw.matchedSkills) ? (raw.matched_skills ?? raw.matchedSkills) : [],
  skills: Array.isArray(raw.skills) ? raw.skills : [],
  contextWarning: (raw.context_warning ?? raw.contextWarning ?? null) as string | null
});

export const sourcingApi = {
  search: async (params: SourcingSearchParams): Promise<SourcingSearchResult> => {
    const { data } = await apiClient.post<ApiResponse<any>>('/admin/hr/sourcing/search', {
      search_context_type: params.searchType,
      job_id: params.jobId,
      query_text: params.freeQuery
    });
    const payload = (data?.data ?? {}) as AnyRecord;
    const raw = Array.isArray(payload.candidates) ? payload.candidates : Array.isArray(payload) ? payload : [];
    return {
      candidates: raw.map(mapCandidate),
      searchType: params.searchType,
      contextWarning: (payload.context_warning ?? payload.contextWarning ?? null) as string | null
    };
  },

  revealContact: async (userId: string): Promise<RevealContactResult> => {
    const { data } = await apiClient.post<ApiResponse<any>>(`/admin/hr/sourcing/candidates/${userId}/reveal-contact`, {
      search_context_type: 'SOURCING'
    });
    const payload = (data?.data ?? {}) as AnyRecord;
    return {
      userId: (payload.user_id ?? payload.userId ?? userId) as string,
      phoneNumber: (payload.phone_number ?? payload.phoneNumber ?? '') as string
    };
  }
};
