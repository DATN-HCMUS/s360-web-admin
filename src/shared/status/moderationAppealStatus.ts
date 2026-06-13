export type ModerationAppealStatus = 'pending' | 'approved' | 'rejected';

export type ModerationAppealStatusFilter = ModerationAppealStatus | 'all';

export type ModerationAppealStatusColor = 'default' | 'success' | 'warning' | 'error';

export type AppealDecision = 'approve' | 'reject';

export const getModerationAppealStatusLabel = (status: ModerationAppealStatus): string => {
  if (status === 'pending') return 'Chờ xử lý';
  if (status === 'approved') return 'Đã duyệt';
  return 'Đã từ chối';
};

export const getModerationAppealStatusFilterLabel = (status: ModerationAppealStatusFilter): string => {
  if (status === 'all') return 'Tất cả';
  return getModerationAppealStatusLabel(status);
};

export const getModerationAppealStatusColor = (status: ModerationAppealStatus): ModerationAppealStatusColor => {
  if (status === 'approved') return 'success';
  if (status === 'rejected') return 'error';
  return 'warning';
};

export const getAppealDecisionTitle = (decision: AppealDecision): string =>
  decision === 'approve' ? 'Duyệt kháng nghị' : 'Từ chối kháng nghị';

export const getAppealDecisionButtonLabel = (decision: AppealDecision): string =>
  decision === 'approve' ? 'Duyệt' : 'Từ chối';
