import type { HrJobLifecycleStatus } from './types';

export const LIFECYCLE_STATUS_META: Record<HrJobLifecycleStatus, { label: string; color: 'default' | 'success' | 'warning' | 'error' }> = {
  draft:               { label: 'Nháp',             color: 'default' },
  pending_moderation:  { label: 'Chờ duyệt',        color: 'warning' },
  hidden_by_report:    { label: 'Ẩn do báo cáo',    color: 'warning' },
  active:              { label: 'Đang tuyển',        color: 'success' },
  rejected:            { label: 'Bị từ chối',        color: 'error' },
  closed:              { label: 'Đã đóng',           color: 'default' },
  deleted:             { label: 'Đã xóa mềm',        color: 'error' }
};

export const LIFECYCLE_TRANSITIONS: Record<HrJobLifecycleStatus, HrJobLifecycleStatus[]> = {
  draft:              ['pending_moderation', 'deleted'],
  pending_moderation: ['deleted'],
  hidden_by_report:   [],
  rejected:           ['pending_moderation', 'deleted'],
  active:             ['closed', 'deleted'],
  closed:             ['deleted'],
  deleted:            []
};

export const normalizeLifecycleStatus = (status?: string): HrJobLifecycleStatus => {
  switch (status) {
    case 'draft': case 'pending_moderation': case 'active': case 'hidden_by_report':
    case 'rejected': case 'closed': case 'deleted': return status;
    case 'pending':  return 'pending_moderation';
    case 'expired':  return 'closed';
    default:         return 'draft';
  }
};

export const getTransitionLabel = (fromStatus: HrJobLifecycleStatus, toStatus: HrJobLifecycleStatus): string => {
  if (fromStatus === 'draft'     && toStatus === 'pending_moderation') return 'Gửi duyệt';
  if (fromStatus === 'rejected'  && toStatus === 'pending_moderation') return 'Gửi duyệt lại';
  switch (toStatus) {
    case 'active':   return 'Duyệt và kích hoạt';
    case 'rejected': return 'Từ chối bài đăng';
    case 'closed':   return 'Đóng tin tuyển dụng';
    case 'deleted':  return 'Xóa mềm bài đăng';
    default:         return 'Chuyển sang ' + LIFECYCLE_STATUS_META[toStatus].label;
  }
};
