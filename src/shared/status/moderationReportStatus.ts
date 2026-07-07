export type ModerationReportStatus = 'pending' | 'approved' | 'rejected' | 'banned';

export type ModerationReportStatusFilter = ModerationReportStatus | 'all';

export type ModerationReportStatusColor = 'default' | 'success' | 'warning' | 'error';

export type ModerationReportDecisionStatus = Exclude<ModerationReportStatus, 'pending'>;

export const getModerationReportStatusLabel = (status: ModerationReportStatus): string => {
  if (status === 'pending') return 'Chờ duyệt';
  if (status === 'approved') return 'Đã duyệt';
  if (status === 'rejected') return 'Đã từ chối';
  return 'Bị cấm';
};

export const getModerationReportStatusFilterLabel = (status: ModerationReportStatusFilter): string => {
  if (status === 'all') return 'Tất cả';
  return getModerationReportStatusLabel(status);
};

export const getModerationReportStatusColor = (status: ModerationReportStatus): ModerationReportStatusColor => {
  if (status === 'approved') return 'success';
  if (status === 'rejected') return 'error';
  if (status === 'banned') return 'warning';
  return 'default';
};

export const getModerationReportDecisionLabel = (status: ModerationReportDecisionStatus): string => {
  if (status === 'approved') return 'Duyệt';
  if (status === 'rejected') return 'Từ chối';
  return 'Cấm vĩnh viễn';
};
