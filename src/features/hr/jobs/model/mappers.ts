/* eslint-disable @typescript-eslint/no-explicit-any */
import type { CandidateItem, CandidateStatus, CandidatesResponse } from './types';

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
    aiMatchScore: raw.ai_match_score != null ? Number(raw.ai_match_score) : null,
    aiFeedback: (raw.ai_feedback ?? null) as import('./types').AiFeedback | null,
    aiStatus: (raw.ai_status ?? null) as import('./types').AiScoringStatus | null,
    retryCount: typeof raw.retry_count === 'number' ? raw.retry_count : 0,
    candidate: {
      userId: (candidateRaw.user_id ?? candidateRaw.userId ?? null) as string | null,
      fullName: (candidateRaw.full_name ?? candidateRaw.fullName ?? null) as string | null,
      email: (candidateRaw.email ?? null) as string | null,
      phone: (candidateRaw.phone ?? null) as string | null,
      avatarUrl: (candidateRaw.avatar_url ?? candidateRaw.avatarUrl ?? null) as string | null,
      headline: (candidateRaw.headline ?? null) as string | null,
      summary: (candidateRaw.summary ?? null) as string | null,
      careerGoal: (candidateRaw.career_goal ?? candidateRaw.careerGoal ?? null) as string | null,
      gender: (candidateRaw.gender ?? null) as string | null,
      dateOfBirth: (candidateRaw.date_of_birth ?? candidateRaw.dateOfBirth ?? null) as string | null,
      address: (candidateRaw.address ?? null) as string | null,
      city: (candidateRaw.city ?? null) as string | null,
      country: (candidateRaw.country ?? null) as string | null,
      provinceId: (candidateRaw.province_id ?? candidateRaw.provinceId ?? null) as string | null,
      coverPhotoUrl: (candidateRaw.cover_photo_url ?? candidateRaw.coverPhotoUrl ?? null) as string | null,
      personalWebsite: (candidateRaw.personal_website ?? candidateRaw.personalWebsite ?? null) as string | null,
      interests: Array.isArray(candidateRaw.interests) ? candidateRaw.interests : [],
      skill: Array.isArray(candidateRaw.skill) ? candidateRaw.skill : [],
      portfolioUrl: (candidateRaw.portfolio_url ?? candidateRaw.portfolioUrl ?? null) as string | null,
      linkedinUrl: (candidateRaw.linkedin_url ?? candidateRaw.linkedinUrl ?? null) as string | null,
      resumeUrl: (candidateRaw.resume_url ?? candidateRaw.resumeUrl ?? null) as string | null,
      profileUpdatedAt: (candidateRaw.profile_updated_at ?? candidateRaw.profileUpdatedAt ?? null) as string | null,
      visibility: (candidateRaw.visibility ?? 'private') as 'public' | 'private' | 'connections_only'
    }
  };
};

export const mapCandidatesResponse = (payload: AnyRecord, fallbackJobId: string): CandidatesResponse => {
  const candidatesRaw = (payload.candidates ?? payload.candidate_list ?? []) as AnyRecord[];

  return {
    jobId: (payload.job_id ?? payload.jobId ?? fallbackJobId) as string,
    jobTitle: (payload.job_title ?? payload.jobTitle ?? '') as string,
    candidates: candidatesRaw.map(mapCandidateItem)
  };
};
