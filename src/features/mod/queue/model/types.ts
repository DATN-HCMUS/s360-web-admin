import type { JobModerationStatus, JobModerationStatusFilter } from 'shared/status/jobModerationStatus';
import type { ModerationAppealStatus, ModerationAppealStatusFilter } from 'shared/status/moderationAppealStatus';
import type { ModerationReportStatus, ModerationReportStatusFilter } from 'shared/status/moderationReportStatus';

export type { JobModerationStatus, JobModerationStatusFilter };
export type { ModerationAppealStatus, ModerationAppealStatusFilter };

export type ModerationStatus = ModerationReportStatus;

export type ModerationStatusFilter = ModerationReportStatusFilter;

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

export interface JobReportItem {
  id: string;
  reportType: string;
  reportDetails: string;
  reportEvidenceUrls?: string[];
  status: string;
  createdAt: string;
  reporterName: string;
}

export interface ModerationJobDetail extends ModerationJob {
  description: string | null;
  requirements: string | null;
  benefits: string | null;
  jobType: string | null;
  address: string | null;
  salaryMin: number | null;
  salaryMax: number | null;
  currency: string | null;
  applicationMethod: string | null;
  applicationUrl: string | null;
  applicationEmail: string | null;
  industry: string | null;
  jobFunction: string | null;
  experienceLevel: string | null;
  province: string | null;
  skills: string[];
  reports?: JobReportItem[];
}

export interface ModerateJobInput {
  jobId: string;
  status: 'approved' | 'rejected' | 'deleted' | 'restored';
  reason?: string;
}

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
