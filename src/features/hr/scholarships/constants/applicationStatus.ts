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

export const getApplicationStatusLabel = (status: HrApplicationStatus, t: any) => {
  const labels: Record<HrApplicationStatus, string> = {
    submitted: t('scholarships.status.submitted', 'Đã nộp'),
    under_review: t('scholarships.status.under_review', 'Đang xét duyệt'),
    approved: t('scholarships.status.approved', 'Đã duyệt'),
    rejected: t('scholarships.status.rejected', 'Từ chối')
  };
  return labels[status] || status;
};

export const applicationActionStatusOptions: Array<{ value: HrApplicationActionStatus; label: string }> = [
  { value: 'under_review', label: 'Đang xét duyệt' },
  { value: 'approved', label: 'Đã duyệt' },
  { value: 'rejected', label: 'Từ chối' }
];
