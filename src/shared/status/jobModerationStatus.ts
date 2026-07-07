export type JobModerationStatus = 'pending_moderation' | 'hidden_by_report' | 'active' | 'rejected' | 'deleted';

export type JobModerationStatusFilter = JobModerationStatus | 'all';

export type JobModerationStatusColor = 'default' | 'success' | 'warning' | 'error';

export type JobDecisionStatus = 'approved' | 'rejected' | 'deleted' | 'restored';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const getJobModerationStatusLabel = (status: JobModerationStatus, t?: any): string => {
  if (t) {
    const keyMap: Record<JobModerationStatus, string> = {
      pending_moderation: 'mod.jobs.status.pending_moderation',
      hidden_by_report: 'mod.jobs.status.hidden_by_report',
      active: 'mod.jobs.status.active',
      rejected: 'mod.jobs.status.rejected',
      deleted: 'mod.jobs.status.deleted'
    };
    if (keyMap[status]) return t(keyMap[status]);
  }
  if (status === 'pending_moderation') return 'Chờ duyệt';
  if (status === 'hidden_by_report') return 'Ẩn do báo cáo';
  if (status === 'active') return 'Đã duyệt';
  if (status === 'rejected') return 'Đã từ chối';
  return 'Đã xóa';
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const getJobModerationStatusFilterLabel = (status: JobModerationStatusFilter, t?: any): string => {
  if (status === 'all') return t ? t('common.all', 'Tất cả') : 'Tất cả';
  return getJobModerationStatusLabel(status, t);
};

export const getJobModerationStatusColor = (status: JobModerationStatus): JobModerationStatusColor => {
  if (status === 'active') return 'success';
  if (status === 'hidden_by_report') return 'warning';
  if (status === 'deleted') return 'default';
  if (status === 'rejected') return 'error';
  return 'warning';
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const getJobDecisionLabel = (status: JobDecisionStatus, t?: any): string => {
  if (t) {
    const keyMap: Record<JobDecisionStatus, string> = {
      approved: 'mod.jobs.decision.approvedLabel',
      rejected: 'mod.jobs.decision.rejectedLabel',
      restored: 'mod.jobs.decision.restoredLabel',
      deleted: 'mod.jobs.decision.deletedLabel'
    };
    if (keyMap[status]) return t(keyMap[status]);
  }
  if (status === 'approved') return 'duyệt';
  if (status === 'rejected') return 'từ chối';
  if (status === 'restored') return 'khôi phục';
  return 'xóa';
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const getJobDecisionTitle = (status: JobDecisionStatus, t?: any): string => {
  if (t) {
    const keyMap: Record<JobDecisionStatus, string> = {
      approved: 'mod.jobs.decision.approvedTitle',
      rejected: 'mod.jobs.decision.rejectedTitle',
      restored: 'mod.jobs.decision.restoredTitle',
      deleted: 'mod.jobs.decision.deletedTitle'
    };
    if (keyMap[status]) return t(keyMap[status]);
  }
  if (status === 'approved') return 'Duyệt công việc';
  if (status === 'rejected') return 'Từ chối công việc';
  if (status === 'restored') return 'Khôi phục công việc';
  return 'Xóa công việc';
};

export const jobDecisionRequiresReason = (status: JobDecisionStatus): boolean =>
  status === 'rejected' || status === 'deleted' || status === 'restored';
