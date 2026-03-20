import type {
  CandidateItem,
  CandidateStatus,
  CandidatesResponse,
} from './types';

type AnyRecord = Record<string, any>;

export const mapCandidateItem = (raw: AnyRecord): CandidateItem => {
  const candidateRaw = (raw.candidate ?? {}) as AnyRecord;

  return {
    applicationId: (raw.application_id ?? raw.applicationId ?? '') as string,
    status: (raw.status ?? 'applied') as CandidateStatus,
    resumeUrl: (raw.resume_url ?? raw.resumeUrl ?? null) as string | null,
    coverUrl: (raw.cover_url ?? raw.coverUrl ?? null) as string | null,
    note: (raw.note ?? null) as string | null,
    appliedAt: (raw.applied_at ?? raw.appliedAt ?? '') as string,
    updatedAt: (raw.updated_at ?? raw.updatedAt ?? '') as string,
    candidate: {
      userId: (candidateRaw.user_id ?? candidateRaw.userId ?? null) as string | null,
      fullName: (candidateRaw.full_name ?? candidateRaw.fullName ?? null) as string | null,
      email: (candidateRaw.email ?? null) as string | null,
      phone: (candidateRaw.phone ?? null) as string | null,
      avatarUrl: (candidateRaw.avatar_url ?? candidateRaw.avatarUrl ?? null) as string | null,
      headline: (candidateRaw.headline ?? null) as string | null,
      portfolioUrl: (candidateRaw.portfolio_url ?? candidateRaw.portfolioUrl ?? null) as string | null,
      linkedinUrl: (candidateRaw.linkedin_url ?? candidateRaw.linkedinUrl ?? null) as string | null,
      resumeUrl: (candidateRaw.resume_url ?? candidateRaw.resumeUrl ?? null) as string | null,
        visibility: (candidateRaw.visibility ?? 'private') as 'public' | 'private',
    },
  };
};

export const mapCandidatesResponse = (
  payload: AnyRecord,
  fallbackJobId: string,
): CandidatesResponse => {
  const candidatesRaw = (payload.candidates ?? payload.candidate_list ?? []) as AnyRecord[];

  return {
    jobId: (payload.job_id ?? payload.jobId ?? fallbackJobId) as string,
    jobTitle: (payload.job_title ?? payload.jobTitle ?? '') as string,
    candidates: candidatesRaw.map(mapCandidateItem),
  };
};
