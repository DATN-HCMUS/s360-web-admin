import type { CandidateStatus, CandidateUpdatableStatus } from './types';

export const STATUS_CONFIG: Record<CandidateStatus, { label: string; color: string; bg: string }> = {
  applied: { label: 'Đã ứng tuyển', color: '#475569', bg: '#F1F5F9' },
  waiting: { label: 'Chờ xét duyệt', color: '#D97706', bg: '#FEF3C7' },
  passedcv: { label: 'Qua CV', color: '#0284C7', bg: '#E0F2FE' },
  interview: { label: 'Phỏng vấn', color: '#4F46E5', bg: '#EEF2FF' },
  offer: { label: 'Offer', color: '#16A34A', bg: '#DCFCE7' },
  offer_accepted: { label: 'Đã nhận offer', color: '#15803D', bg: '#DCFCE7' },
  offer_declined: { label: 'Từ chối offer', color: '#E11D48', bg: '#FFE4E6' },
  withdrawn: { label: 'Đã rút đơn', color: '#DC2626', bg: '#FEE2E2' },
  rejected: { label: 'Từ chối', color: '#E11D48', bg: '#FFE4E6' },
  closed_by_system: { label: 'Đã đóng', color: '#6B7280', bg: '#F3F4F6' }
};

export const PIPELINE_STAGES: CandidateUpdatableStatus[] = ['applied', 'waiting', 'passedcv', 'interview', 'offer', 'rejected'];

export const TERMINAL_STATUSES: CandidateStatus[] = ['offer_accepted', 'offer_declined', 'withdrawn', 'closed_by_system'];

export type CandidateSortOrder = 'newest' | 'oldest' | 'gpa_desc' | 'gpa_asc';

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
