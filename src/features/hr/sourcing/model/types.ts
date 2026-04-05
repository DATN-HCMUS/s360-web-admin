export type SourcingSearchType = 'JOB_BASED' | 'FREE_QUERY';

export interface SourcingSearchParams {
  searchType: SourcingSearchType;
  jobId?: string;
  freeQuery?: string;
}

export interface SourcingCandidate {
  userId: string;
  fullName: string | null;
  avatarUrl: string | null;
  headline: string | null;
  matchScore: number | null; // 0-1 or 0-100
  matchReasonSummary: string | null;
  matchedSkills: string[];
  skills: string[];
  contextWarning?: string | null; // e.g. 'job_closed'
}

export interface SourcingSearchResult {
  candidates: SourcingCandidate[];
  searchType: SourcingSearchType;
  contextWarning?: string | null;
}

export interface RevealContactResult {
  userId: string;
  phoneNumber: string;
}
