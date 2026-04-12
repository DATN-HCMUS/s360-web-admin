/* eslint-disable @typescript-eslint/no-explicit-any */
import apiClient from 'shared/api/client';
import type { ApiResponse } from 'shared/types/common';
import type {
  ModerationAppeal,
  ModerationAppealsResponse,
  ModerationAppealStatusFilter,
  JobModerationStatusFilter,
  ModerationJob,
  ModerationJobsResponse,
  ModerateJobInput,
  ModerateReportInput,
  ReviewModerationAppealInput,
  ModerationReport,
  ModerationReportsResponse,
  ModerationStatusFilter,
} from '../model/types';

type AnyRecord = Record<string, any>;

const asString = (value: unknown): string =>
  typeof value === 'string' ? value : '';

const mapReport = (raw: AnyRecord): ModerationReport => ({
  id: asString(raw.id),
  postId: asString(raw.postId ?? raw.post_id),
  post: raw.post
    ? {
        id: asString(raw.post.id),
        title: raw.post.title ?? null,
        content: asString(raw.post.content),
        authorId: asString(raw.post.authorId ?? raw.post.author_id),
        clubId: asString(raw.post.clubId ?? raw.post.club_id),
        status: asString(raw.post.status),
        moderationStatus: asString(
          raw.post.moderationStatus ?? raw.post.moderation_status,
        ) as ModerationReport['status'],
        createdAt: asString(raw.post.createdAt ?? raw.post.created_at),
      }
    : null,
  reporterUserId: asString(raw.reporterUserId ?? raw.reporter_user_id),
  reason: asString(raw.reason),
  status: asString(raw.status) as ModerationReport['status'],
  decisionReason: asString(raw.decisionReason ?? raw.decision_reason) || null,
  decisionByAccountId:
    asString(raw.decisionByAccountId ?? raw.decision_by_account_id) || null,
  decidedAt: asString(raw.decidedAt ?? raw.decided_at) || null,
  createdAt: asString(raw.createdAt ?? raw.created_at),
  updatedAt: asString(raw.updatedAt ?? raw.updated_at),
});

const mapJob = (raw: AnyRecord): ModerationJob => ({
  id: asString(raw.id),
  title: asString(raw.title),
  status: asString(raw.status) as ModerationJob['status'],
  companyId: asString(raw.companyId ?? raw.company_id),
  companyName: asString(raw.companyName ?? raw.company_name) || null,
  createdAt: asString(raw.createdAt ?? raw.created_at),
  updatedAt: asString(raw.updatedAt ?? raw.updated_at),
  deadline: asString(raw.deadline) || null,
  publishDate: asString(raw.publishDate ?? raw.publish_date) || null,
  applyCount: Number(raw.applyCount ?? raw.apply_count ?? 0),
  submittedReportCount: Number(
    raw.submittedReportCount ?? raw.submitted_report_count ?? 0,
  ),
});

const mapAppeal = (raw: AnyRecord): ModerationAppeal => ({
  id: asString(raw.id),
  status: asString(raw.status) as ModerationAppeal['status'],
  reason: asString(raw.reason),
  jobId: asString(raw.jobId ?? raw.job_id),
  jobTitle: asString(raw.jobTitle ?? raw.job_title) || null,
  companyId: asString(raw.companyId ?? raw.company_id),
  companyName: asString(raw.companyName ?? raw.company_name) || null,
  requesterAccountId:
    asString(raw.requesterAccountId ?? raw.requester_account_id) || null,
  reviewerAccountId:
    asString(raw.reviewerAccountId ?? raw.reviewer_account_id) || null,
  reviewNote: asString(raw.reviewNote ?? raw.review_note) || null,
  reviewedAt: asString(raw.reviewedAt ?? raw.reviewed_at) || null,
  createdAt: asString(raw.createdAt ?? raw.created_at),
  updatedAt: asString(raw.updatedAt ?? raw.updated_at),
});

export const moderationApi = {
  getReports: async (
    status: ModerationStatusFilter,
  ): Promise<ModerationReportsResponse> => {
    const { data } = await apiClient.get<ApiResponse<any>>(
      '/admin/moderator/reports',
      {
        params: { status },
      },
    );

    const payload = (data.data ?? {}) as AnyRecord;

    return {
      reports: Array.isArray(payload.reports)
        ? payload.reports.map((report: AnyRecord) => mapReport(report))
        : [],
    };
  },

  getJobs: async (
    status: JobModerationStatusFilter,
    keyword?: string,
  ): Promise<ModerationJobsResponse> => {
    const { data } = await apiClient.get<ApiResponse<any>>('/admin/moderator/jobs', {
      params: {
        status,
        keyword: keyword?.trim() || undefined,
      },
    });

    const payload = (data.data ?? {}) as AnyRecord;

    return {
      jobs: Array.isArray(payload.jobs)
        ? payload.jobs.map((job: AnyRecord) => mapJob(job))
        : [],
    };
  },

  getAppeals: async (
    status: ModerationAppealStatusFilter,
    keyword?: string,
  ): Promise<ModerationAppealsResponse> => {
    const { data } = await apiClient.get<ApiResponse<any>>('/admin/moderator/appeals', {
      params: {
        status: status === 'all' ? undefined : status,
        keyword: keyword?.trim() || undefined,
      },
    });

    const payload = (data.data ?? {}) as AnyRecord;

    return {
      appeals: Array.isArray(payload.appeals)
        ? payload.appeals.map((appeal: AnyRecord) => mapAppeal(appeal))
        : [],
    };
  },

  moderateReport: async ({
    reportId,
    status,
    reason,
  }: ModerateReportInput): Promise<void> => {
    await apiClient.patch(`/admin/moderator/reports/${reportId}/decision`, {
      status,
      reason,
    });
  },

  moderateJob: async ({
    jobId,
    status,
    reason,
  }: ModerateJobInput): Promise<void> => {
    await apiClient.patch(`/admin/moderator/jobs/${jobId}/decision`, {
      status,
      reason: reason?.trim() || undefined,
    });
  },

  reviewAppeal: async ({
    appealId,
    decision,
    note,
  }: ReviewModerationAppealInput): Promise<void> => {
    await apiClient.patch(`/admin/moderator/appeals/${appealId}/review`, {
      decision,
      note: note?.trim() || undefined,
    });
  },
};
