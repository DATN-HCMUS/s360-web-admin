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
  contextWarning?: string | null;
  resumeUrl: string | null;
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

// API Response Types (replacing 'any')
interface ApiCandidateResponse {
  user_id?: string;
  userId?: string;
  full_name?: string;
  fullName?: string;
  avatar_url?: string;
  avatarUrl?: string;
  headline?: string | null;
  ai_match_score?: number | string | null;
  match_reason_summary?: string | null;
  matchReasonSummary?: string | null;
  matched_skills?: string[];
  matchedSkills?: string[];
  skills?: string[];
  context_warning?: string | null;
  contextWarning?: string | null;
  resume_url?: string | null;
  resumeUrl?: string | null;
}

interface ApiSearchResponse {
  candidates?: ApiCandidateResponse[];
  context_warning?: string | null;
  contextWarning?: string | null;
}

interface ApiRevealContactResponse {
  user_id?: string;
  userId?: string;
  phone_number?: string;
  phoneNumber?: string;
}

interface ApiResponse<T> {
  data?: T;
  success?: boolean;
  message?: string;
}

export type { ApiCandidateResponse, ApiSearchResponse, ApiRevealContactResponse, ApiResponse };
