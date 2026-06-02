export type CandidateStatus =
  | 'applied'
  | 'waiting'
  | 'passedcv'
  | 'interview'
  | 'offer'
  | 'offer_accepted'
  | 'offer_declined'
  | 'withdrawn'
  | 'rejected'
  | 'closed_by_system';

export type CandidateUpdatableStatus =
  | 'applied'
  | 'waiting'
  | 'passedcv'
  | 'interview'
  | 'offer'
  | 'rejected';

export interface CandidateInfo {
  userId: string | null;
  fullName: string | null;
  email: string | null;
  phone: string | null;
  avatarUrl: string | null;
  headline: string | null;
  summary: string | null;
  careerGoal: string | null;
  gender: string | null;
  dateOfBirth: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  provinceId: string | null;
  coverPhotoUrl: string | null;
  personalWebsite: string | null;
  interests: string[];
  skill: string[];
  portfolioUrl: string | null;
  linkedinUrl: string | null;
  resumeUrl: string | null;
  profileUpdatedAt: string | null;
  visibility: 'public' | 'private' | 'connections_only';
}

export type AiScoringStatus = 'PENDING' | 'PROCESSING' | 'SUCCESS' | 'FAILED';

export interface AiFeedback {
  overall_score?: number;
  matched_skills?: string[];
  missing_skills?: string[];
  recommendation?: string;
}

export interface CandidateItem {
  applicationId: string;
  status: CandidateStatus;
  resumeUrl: string | null;
  coverUrl: string | null;
  note: string | null;
  appliedAt: string;
  updatedAt: string;
  candidate: CandidateInfo;
  aiMatchScore: number | null;
  aiFeedback: AiFeedback | null;
  aiStatus: AiScoringStatus | null;
  retryCount: number;
}

export interface GetCandidatesParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: CandidateStatus | 'all';
}

export interface CandidatesResponse {
  jobId: string;
  jobTitle: string;
  candidates: CandidateItem[];
}
