import { useQuery, useMutation } from '@tanstack/react-query';
import apiClient from './client';
import type { ApiResponse } from 'shared/types/common';

// ==============================|| AI MATCHING SERVICE ||============================== //

export interface SuggestedCandidate {
  user_id: string;
  match_score: number;
  semantic_score: number;
  rerank_score: number;
  matched_skills: string[];
  location_match: boolean;
  profile_completeness: number;
  // Enriched by backend from DB
  full_name: string | null;
  avatar_url: string | null;
  headline: string | null;
  resume_url: string | null;
  province_id: string | null;
  email: string | null;
}

export interface SuggestedCandidatesResponse {
  job_id: string;
  model_version: string;
  candidates: SuggestedCandidate[];
}

export interface SuggestParams {
  limit?: number;
  province_id?: string;
  degree_level?: string;
  current_status?: string;
}

export const aiMatchingKeys = {
  all: ['ai-matching'] as const,
  suggestions: (jobId: string, params?: SuggestParams) => [...aiMatchingKeys.all, 'suggestions', jobId, params] as const
};

export const useSuggestedCandidates = (jobId: string, params?: SuggestParams) => {
  return useQuery({
    queryKey: aiMatchingKeys.suggestions(jobId, params),
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<SuggestedCandidatesResponse>>(`/admin/hr/jobs/${jobId}/suggested-candidates`, {
        params
      });
      return data.data;
    },
    enabled: !!jobId,
    staleTime: 5 * 60 * 1000 // 5 minutes — embeddings don't change per request
  });
};

export interface MatchExplanationResponse {
  job_id: string;
  user_id: string;
  explanation: string;
  match_score: number;
  matched_skills: string[];
}

export const aiExplainKeys = {
  explain: (jobId: string, userId: string) => ['ai-matching', 'explain', jobId, userId] as const
};

export const useMatchExplanation = (jobId: string, userId: string, enabled: boolean) => {
  return useQuery({
    queryKey: aiExplainKeys.explain(jobId, userId),
    queryFn: async () => {
      const { data } = await apiClient.post<ApiResponse<MatchExplanationResponse>>(`/admin/hr/jobs/${jobId}/explain/${userId}`);
      return data.data;
    },
    enabled: enabled && !!jobId && !!userId,
    staleTime: 60 * 60 * 1000, // 1 hour — matches AI service cache
    retry: 1
  });
};

export const useMatchFeedback = () => {
  return useMutation({
    mutationFn: async ({ jobId, userId, action }: { jobId: string; userId: string; action: 'clicked' | 'contacted' | 'dismissed' }) => {
      await apiClient.post(`/admin/hr/jobs/${jobId}/match-feedback`, {
        user_id: userId,
        action
      });
    }
  });
};

// ── Backfill & Stats ──────────────────────────────────────────────────────────

export interface AiIndexStats {
  status: string;
  model_version: string;
  qdrant: string;
  jobs_indexed: number;
  candidates_indexed: number;
}

export interface BackfillResult {
  jobs_queued: number;
  candidates_queued: number;
}

export const useAiStats = (polling: boolean) =>
  useQuery({
    queryKey: ['ai-matching', 'stats'],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<AiIndexStats>>('/admin/ai/stats');
      return data.data;
    },
    enabled: true, // always fetch on mount to show current counts
    refetchInterval: polling ? 3000 : false, // poll every 3s only during backfill
    staleTime: 0
  });

export const useBackfill = () =>
  useMutation({
    mutationFn: async (target: 'jobs' | 'candidates' | 'all' = 'all') => {
      const { data } = await apiClient.post<ApiResponse<BackfillResult>>('/admin/ai/backfill', { target });
      return data.data;
    }
  });

export interface QueueStats {
  waiting: number;
  active: number;
  completed: number;
  failed: number;
}

export const useQueueStats = (polling: boolean) =>
  useQuery({
    queryKey: ['ai-matching', 'queue-stats'],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<QueueStats>>('/admin/ai/queue-stats');
      return data.data;
    },
    enabled: polling,
    refetchInterval: polling ? 2000 : false, // poll every 2s during backfill
    staleTime: 0
  });
