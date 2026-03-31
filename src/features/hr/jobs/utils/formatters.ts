import type { HrJobDetail } from '../model/types';

export const formatDate = (dateInput: string | Date | null | undefined) => {
  if (!dateInput) return '—';
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

export const formatSalary = (job: HrJobDetail) => {
  const min = job.salary?.min ?? 0;
  const max = job.salary?.max ?? 0;
  const sym = job.salary?.currency?.symbol || '';
  if (!min && !max) return 'Thỏa thuận';
  return `${sym}${min.toLocaleString()} - ${sym}${max.toLocaleString()}`;
};

export const formatLocation = (job: HrJobDetail) => {
  const parts: string[] = [];
  if (job.location?.address) parts.push(job.location.address);
  if (job.location?.ward?.name) parts.push(job.location.ward.name);
  if (job.location?.province?.name) parts.push(job.location.province.name);
  return parts.join(', ') || 'Không xác định';
};
