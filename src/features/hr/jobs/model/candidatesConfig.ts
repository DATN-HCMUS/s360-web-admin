import type { CandidateStatus, CandidateUpdatableStatus } from './types';

export const STATUS_CONFIG: Record<CandidateStatus, { label: string; color: string; bg: string }> = {
  applied:          { label: 'Đã ứng tuyển',        color: '#2196F3', bg: '#E3F2FD' },
  waiting:          { label: 'Chờ xét duyệt',        color: '#FF9800', bg: '#FFF3E0' },
  passedcv:         { label: 'Qua CV',               color: '#9C27B0', bg: '#F3E5F5' },
  interview:        { label: 'Phỏng vấn',            color: '#00BCD4', bg: '#E0F7FA' },
  offer:            { label: 'Offer',                color: '#4CAF50', bg: '#E8F5E9' },
  offer_accepted:   { label: 'Đã nhận offer',        color: '#2E7D32', bg: '#E8F5E9' },
  offer_declined:   { label: 'Đã từ chối offer',     color: '#F57C00', bg: '#FFF3E0' },
  withdrawn:        { label: 'Đã rút hồ sơ',         color: '#5C6BC0', bg: '#E8EAF6' },
  rejected:         { label: 'Từ chối',              color: '#F44336', bg: '#FFEBEE' },
  closed_by_system: { label: 'Đóng bởi hệ thống',   color: '#546E7A', bg: '#ECEFF1' }
};

export const PIPELINE_STAGES: CandidateUpdatableStatus[] = [
  'applied', 'waiting', 'passedcv', 'interview', 'offer', 'rejected'
];

export const TERMINAL_STATUSES: CandidateStatus[] = [
  'offer_accepted', 'offer_declined', 'withdrawn', 'closed_by_system'
];

export type CandidateSortOrder = 'newest' | 'oldest';

export const formatCandidateDate = (value: string | Date | null | undefined): string => {
  if (!value) return '—';
  try {
    let normalized: string;
    if (value instanceof Date) {
      normalized = value.toISOString();
    } else {
      normalized = value.replace(' ', 'T').replace(/([+-])(\d{2})$/, '$1$2:00');
    }
    const d = new Date(normalized);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch {
    return '—';
  }
};
