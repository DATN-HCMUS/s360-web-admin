export type JobModerationStatus =
  | 'pending_moderation'
  | 'hidden_by_report'
  | 'active'
  | 'rejected'
  | 'deleted';

export type JobModerationStatusFilter = JobModerationStatus | 'all';

export type JobModerationStatusColor = 'default' | 'success' | 'warning' | 'error';

export type JobDecisionStatus = 'approved' | 'rejected' | 'deleted' | 'restored';

export const getJobModerationStatusLabel = (status: JobModerationStatus): string => {
  if (status === 'pending_moderation') return 'Chờ duyệt';
  if (status === 'hidden_by_report') return 'Ẩn do báo cáo';
  if (status === 'active') return 'Đã duyệt';
  if (status === 'rejected') return 'Đã từ chối';
  return 'Đã xóa';
};

export const getJobModerationStatusFilterLabel = (status: JobModerationStatusFilter): string => {
  if (status === 'all') return 'Tất cả';
  return getJobModerationStatusLabel(status);
};

export const getJobModerationStatusColor = (status: JobModerationStatus): JobModerationStatusColor => {
  if (status === 'active') return 'success';
  if (status === 'hidden_by_report') return 'warning';
  if (status === 'deleted') return 'default';
  if (status === 'rejected') return 'error';
  return 'warning';
};

export const getJobDecisionLabel = (status: JobDecisionStatus): string => {
  if (status === 'approved') return 'duyệt';
  if (status === 'rejected') return 'từ chối';
  if (status === 'restored') return 'khôi phục';
  return 'xóa';
};

export const getJobDecisionTitle = (status: JobDecisionStatus): string => {
  if (status === 'approved') return 'Duyệt tin tuyển dụng';
  if (status === 'rejected') return 'Từ chối tin tuyển dụng';
  if (status === 'restored') return 'Khôi phục tin tuyển dụng';
  return 'Xóa tin tuyển dụng';
};

export const jobDecisionRequiresReason = (status: JobDecisionStatus): boolean =>
  status === 'rejected' || status === 'deleted' || status === 'restored';
