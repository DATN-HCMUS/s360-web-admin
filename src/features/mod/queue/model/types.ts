export type ModerationStatus = 'pending' | 'approved' | 'rejected' | 'banned';

export type ModerationStatusFilter = ModerationStatus | 'all';

export type JobModerationStatus =
  | 'pending_moderation'
  | 'hidden_by_report'
  | 'active'
  | 'rejected'
  | 'deleted';

export type JobModerationStatusFilter = JobModerationStatus | 'all';

export interface ModerationPostSummary {
  id: string;
  title: string | null;
  content: string;
  authorId: string;
  clubId: string;
  status: string;
  moderationStatus: ModerationStatus;
  createdAt: string;
}

export interface ModerationReport {
  id: string;
  postId: string;
  post: ModerationPostSummary | null;
  reporterUserId: string;
  reason: string;
  status: ModerationStatus;
  decisionReason: string | null;
  decisionByAccountId: string | null;
  decidedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ModerationReportsResponse {
  reports: ModerationReport[];
}

export interface ModerateReportInput {
  reportId: string;
  status: Exclude<ModerationStatus, 'pending'>;
  reason: string;
}

export interface ModerationJob {
  id: string;
  title: string;
  status: JobModerationStatus;
  companyId: string;
  companyName: string | null;
  createdAt: string;
  updatedAt: string;
  deadline: string | null;
  publishDate: string | null;
  applyCount: number;
  submittedReportCount: number;
}

export interface ModerationJobsResponse {
  jobs: ModerationJob[];
}

export interface ModerateJobInput {
  jobId: string;
  status: 'approved' | 'rejected' | 'deleted' | 'restored';
  reason?: string;
}

export type ModerationAppealStatus = 'pending' | 'approved' | 'rejected';

export type ModerationAppealStatusFilter = ModerationAppealStatus | 'all';

export interface ModerationAppeal {
  id: string;
  status: ModerationAppealStatus;
  reason: string;
  jobId: string;
  jobTitle: string | null;
  companyId: string;
  companyName: string | null;
  requesterAccountId: string | null;
  reviewerAccountId: string | null;
  reviewNote: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ModerationAppealsResponse {
  appeals: ModerationAppeal[];
}

export interface ReviewModerationAppealInput {
  appealId: string;
  decision: 'approve' | 'reject';
  note?: string;
}
