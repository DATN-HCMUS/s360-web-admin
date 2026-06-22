import type { HrApplicationActionStatus, HrApplicationStatus } from 'features/hr/scholarships';

export const getApplicationStatusColor = (status: HrApplicationStatus) => {
  const colors: Record<HrApplicationStatus, 'default' | 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success'> = {
    submitted: 'primary',
    under_review: 'warning',
    approved: 'success',
    rejected: 'error'
  };
  return colors[status] || 'default';
};

export const getApplicationStatusLabel = (status: HrApplicationStatus) => {
  const labels: Record<HrApplicationStatus, string> = {
    submitted: 'Đã nộp',
    under_review: 'Đang xét duyệt',
    approved: 'Đã duyệt',
    rejected: 'Từ chối'
  };
  return labels[status] || status;
};

export const applicationActionStatusOptions: Array<{ value: HrApplicationActionStatus; label: string }> = [
  { value: 'under_review', label: 'Đang xét duyệt' },
  { value: 'approved', label: 'Đã duyệt' },
  { value: 'rejected', label: 'Từ chối' }
];
