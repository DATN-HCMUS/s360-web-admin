import { useCallback, useEffect, useRef, useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { store } from 'app/store/store';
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

// ─── Streaming variant ────────────────────────────────────────────────────────
// EventSource doesn't support POST + custom headers, so use fetch + ReadableStream.
// Frontend gets metadata + tokens incrementally, mirroring the SSE backend proxy.

export interface StreamExplanationState {
  metadata: {
    match_score: number;
    matched_skills: string[];
    inferred_skills: string[];
    source: string;
    cached: boolean;
  } | null;
  text: string; // accumulated explanation text
  done: boolean;
  error: string | null;
  loading: boolean;
}

type SseEvent = { event: string; data: string };

type SseExplanationPayload = {
  text?: string;
  match_score?: number;
  matched_skills?: string[];
  inferred_skills?: string[];
  source?: string;
  cached?: boolean;
};

type SseChatPayload = {
  text?: string;
};

type StreamError = Error & { name?: string };

function parseSseChunk(buffer: string): { events: SseEvent[]; remainder: string } {
  // Split on double-newline boundaries (one SSE message per block)
  const parts = buffer.split(/\r?\n\r?\n/);
  const remainder = parts.pop() ?? '';
  const events: SseEvent[] = [];
  for (const part of parts) {
    if (!part.trim()) continue;
    let event = 'message';
    let data = '';
    for (const line of part.split(/\r?\n/)) {
      if (line.startsWith('event:')) event = line.slice(6).trim();
      else if (line.startsWith('data:')) data += line.slice(5).trim();
    }
    events.push({ event, data });
  }
  return { events, remainder };
}

// Typewriter render speed — chars revealed per animation frame (~60fps).
// 2 chars/frame ≈ 120 chars/sec, matches DeepSeek upstream rate so buffer stays small.
const TYPEWRITER_CHARS_PER_FRAME = 2;

/**
 * Shared typewriter buffer + RAF drain loop. Both explanation and chat hooks
 * use this to reveal SSE chunks one tick at a time. `push(piece, instant=true)`
 * bypasses the typewriter (used for cache hits where the full text is known).
 */
function useTypewriter() {
  const [text, setText] = useState('');
  const bufferRef = useRef<string>('');
  const doneRef = useRef<boolean>(false);
  const rafRef = useRef<number | null>(null);
  const onFinalizeRef = useRef<(() => void) | null>(null);

  const cancelRaf = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  const tick = useCallback(() => {
    if (bufferRef.current.length > 0) {
      const slice = bufferRef.current.slice(0, TYPEWRITER_CHARS_PER_FRAME);
      bufferRef.current = bufferRef.current.slice(TYPEWRITER_CHARS_PER_FRAME);
      setText((t) => t + slice);
    }
    if (bufferRef.current.length === 0 && doneRef.current) {
      rafRef.current = null;
      onFinalizeRef.current?.();
      return;
    }
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const ensureRaf = useCallback(() => {
    if (rafRef.current === null) rafRef.current = requestAnimationFrame(tick);
  }, [tick]);

  const push = useCallback(
    (piece: string, instant = false) => {
      if (!piece) return;
      if (instant) setText((t) => t + piece);
      else {
        bufferRef.current += piece;
        ensureRaf();
      }
    },
    [ensureRaf]
  );

  const setDone = useCallback(
    (onFinalize?: () => void) => {
      doneRef.current = true;
      onFinalizeRef.current = onFinalize ?? null;
      ensureRaf(); // run finalize even when buffer is empty
    },
    [ensureRaf]
  );

  const reset = useCallback(() => {
    cancelRaf();
    bufferRef.current = '';
    doneRef.current = false;
    onFinalizeRef.current = null;
    setText('');
  }, []);

  return { text, push, setDone, reset };
}

/**
 * Stream-aware explanation hook. Cache hits skip the typewriter (instant render).
 * Triggers via `start()`; not auto-fired.
 */
export const useMatchExplanationStream = (jobId: string, userId: string) => {
  const tw = useTypewriter();
  const [metadata, setMetadata] = useState<StreamExplanationState['metadata']>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const cachedRef = useRef<boolean>(false);
  const finalPayloadRef = useRef<SseExplanationPayload | null>(null);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    tw.reset();
    cachedRef.current = false;
    finalPayloadRef.current = null;
  }, [tw]);

  const finalize = useCallback(() => {
    const payload = finalPayloadRef.current;
    setLoading(false);
    setDone(true);
    if (payload && metadata === null) {
      setMetadata({
        match_score: payload.match_score ?? 0,
        matched_skills: payload.matched_skills ?? [],
        inferred_skills: payload.inferred_skills ?? [],
        source: payload.source ?? 'unknown',
        cached: payload.cached ?? false
      });
    }
  }, [metadata]);

  const start = useCallback(async () => {
    if (!jobId || !userId) return;
    stop();
    setMetadata(null);
    setLoading(true);
    setDone(false);
    setError(null);

    const controller = new AbortController();
    abortRef.current = controller;

    const token = store.getState().adminAuth?.accessToken;
    const baseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/$/, '');
    const url = `${baseUrl}/admin/hr/jobs/${jobId}/explain/${userId}/stream`;

    try {
      const resp = await fetch(url, {
        method: 'POST',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          Accept: 'text/event-stream'
        },
        signal: controller.signal
      });
      if (!resp.ok || !resp.body) {
        const errText = await resp.text().catch(() => `HTTP ${resp.status}`);
        setLoading(false);
        setDone(true);
        setError(errText);
        return;
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done: chunkDone } = await reader.read();
        if (chunkDone) break;
        buffer += decoder.decode(value, { stream: true });
        const { events, remainder } = parseSseChunk(buffer);
        buffer = remainder;

        for (const evt of events) {
          if (!evt.data) continue;
          let payload: SseExplanationPayload;
          try {
            payload = JSON.parse(evt.data);
          } catch {
            continue;
          }
          if (evt.event === 'metadata') {
            cachedRef.current = !!payload?.cached;
            setMetadata(payload as StreamExplanationState['metadata']);
          } else if (evt.event === 'chunk') {
            const piece = typeof payload?.text === 'string' ? payload.text : '';
            tw.push(piece, cachedRef.current);
          } else if (evt.event === 'done') {
            finalPayloadRef.current = payload;
            tw.setDone(finalizeRef.current);
          }
        }
      }
      // Stream closed without explicit "done" event — force finalize
      tw.setDone(finalizeRef.current);
    } catch (err) {
      const error = err as StreamError;
      if (error?.name === 'AbortError') return;
      setLoading(false);
      setDone(true);
      setError(error?.message || 'Stream failed');
    }
  }, [jobId, userId, stop, tw]);

  // Cancel on unmount only — `stop` identity changes every render (tw rebuilds),
  // so depending on it directly aborts the in-flight stream on each chunk.
  const stopRef = useRef(stop);
  stopRef.current = stop;
  useEffect(() => () => stopRef.current(), []);

  // `finalize` closes over `metadata` state, which changes mid-stream when a
  // metadata event arrives. Cache it in a ref so the in-flight async loop always
  // calls the latest version without creating a new `start` closure each time.
  const finalizeRef = useRef(finalize);
  finalizeRef.current = finalize;

  return { text: tw.text, metadata, loading, done, error, start, stop };
};

/**
 * Free-query explanation stream — explain why a candidate matches an HR's
 * arbitrary search text (no job_id). Backend synthesises a pseudo-job from
 * `queryText` and reuses the same explanation pipeline.
 *
 * Mirrors `useMatchExplanationStream` shape so the same ExplanationModal can
 * consume either via prop selection. Chat is disabled in free-query mode
 * because the ai-service `/chat/...` endpoint still requires a real job_id.
 */
export const useFreeQueryExplanationStream = (queryText: string, userId: string) => {
  const tw = useTypewriter();
  const [metadata, setMetadata] = useState<StreamExplanationState['metadata']>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const cachedRef = useRef<boolean>(false);
  const finalPayloadRef = useRef<SseExplanationPayload | null>(null);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    tw.reset();
    cachedRef.current = false;
    finalPayloadRef.current = null;
  }, [tw]);

  const finalize = useCallback(() => {
    const payload = finalPayloadRef.current;
    setLoading(false);
    setDone(true);
    if (payload && metadata === null) {
      setMetadata({
        match_score: payload.match_score ?? 0,
        matched_skills: payload.matched_skills ?? [],
        inferred_skills: payload.inferred_skills ?? [],
        source: payload.source ?? 'unknown',
        cached: payload.cached ?? false
      });
    }
  }, [metadata]);

  const start = useCallback(async () => {
    if (!queryText || !userId) return;
    stop();
    setMetadata(null);
    setLoading(true);
    setDone(false);
    setError(null);

    const controller = new AbortController();
    abortRef.current = controller;

    const token = store.getState().adminAuth?.accessToken;
    const baseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/$/, '');
    const url = `${baseUrl}/admin/hr/sourcing/explain/${userId}/stream`;

    try {
      const resp = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          Accept: 'text/event-stream'
        },
        body: JSON.stringify({ query_text: queryText }),
        signal: controller.signal
      });
      if (!resp.ok || !resp.body) {
        const errText = await resp.text().catch(() => `HTTP ${resp.status}`);
        setLoading(false);
        setDone(true);
        setError(errText);
        return;
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done: chunkDone } = await reader.read();
        if (chunkDone) break;
        buffer += decoder.decode(value, { stream: true });
        const { events, remainder } = parseSseChunk(buffer);
        buffer = remainder;

        for (const evt of events) {
          if (!evt.data) continue;
          let payload: SseExplanationPayload;
          try {
            payload = JSON.parse(evt.data);
          } catch {
            continue;
          }
          if (evt.event === 'metadata') {
            cachedRef.current = !!payload?.cached;
            setMetadata(payload as StreamExplanationState['metadata']);
          } else if (evt.event === 'chunk') {
            const piece = typeof payload?.text === 'string' ? payload.text : '';
            tw.push(piece, cachedRef.current);
          } else if (evt.event === 'done') {
            finalPayloadRef.current = payload;
            tw.setDone(finalizeRef.current);
          }
        }
      }
      tw.setDone(finalizeRef.current);
    } catch (err) {
      const error = err as StreamError;
      if (error?.name === 'AbortError') return;
      setLoading(false);
      setDone(true);
      setError(error?.message || 'Stream failed');
    }
  }, [queryText, userId, stop, tw]);

  const stopRef = useRef(stop);
  stopRef.current = stop;
  useEffect(() => () => stopRef.current(), []);

  // Same finalize-ref pattern as useMatchExplanationStream — prevents stale
  // closure over `metadata` state inside the in-flight async loop.
  const finalizeRef = useRef(finalize);
  finalizeRef.current = finalize;

  return { text: tw.text, metadata, loading, done, error, start, stop };
};

// ─── Chat (multi-turn follow-up) ──────────────────────────────────────────────

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatStreamState {
  reply: string;
  loading: boolean;
  error: string | null;
}

/**
 * Send one chat turn and stream the assistant reply. Caller owns the message
 * list — append the user message, call `send`, then commit the final reply
 * when `loading` flips back to false.
 */
export const useMatchChatStream = (jobId: string, userId: string) => {
  const tw = useTypewriter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    tw.reset();
  }, [tw]);

  const send = useCallback(
    async (messages: ChatMessage[]) => {
      if (!jobId || !userId || messages.length === 0) return;
      stop();
      setLoading(true);
      setError(null);

      const controller = new AbortController();
      abortRef.current = controller;

      const token = store.getState().adminAuth?.accessToken;
      const baseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/$/, '');
      const url = `${baseUrl}/admin/hr/jobs/${jobId}/chat/${userId}/stream`;

      try {
        const resp = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            Accept: 'text/event-stream'
          },
          body: JSON.stringify({ messages }),
          signal: controller.signal
        });
        if (!resp.ok || !resp.body) {
          const errText = await resp.text().catch(() => `HTTP ${resp.status}`);
          setLoading(false);
          setError(errText);
          return;
        }

        const reader = resp.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { value, done: chunkDone } = await reader.read();
          if (chunkDone) break;
          buffer += decoder.decode(value, { stream: true });
          const { events, remainder } = parseSseChunk(buffer);
          buffer = remainder;

          for (const evt of events) {
            if (!evt.data) continue;
            let payload: SseChatPayload;
            try {
              payload = JSON.parse(evt.data);
            } catch {
              continue;
            }
            if (evt.event === 'chunk') {
              const piece = typeof payload?.text === 'string' ? payload.text : '';
              tw.push(piece);
            } else if (evt.event === 'done') {
              tw.setDone(() => setLoading(false));
            }
          }
        }
        tw.setDone(() => setLoading(false));
      } catch (err) {
        const error = err as StreamError;
        if (error?.name === 'AbortError') return;
        setLoading(false);
        setError(error?.message || 'Chat stream failed');
      }
    },
    [jobId, userId, stop, tw]
  );

  // Same ref pattern as useMatchExplanationStream — tw rebuilds each render,
  // so stop's identity churns. Without ref, cleanup aborts every chunk.
  const stopRef = useRef(stop);
  stopRef.current = stop;
  useEffect(() => () => stopRef.current(), []);

  return { reply: tw.text, loading, error, send, stop };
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
