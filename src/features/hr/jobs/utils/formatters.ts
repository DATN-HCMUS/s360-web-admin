import type { HrJobDetail } from '../model/types';

export const formatDate = (dateInput: string | Date | null | undefined) => {
  if (!dateInput) return '—';
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

export const formatSalary = (job: { salary?: { min?: number | null; max?: number | null; type?: string; currency?: { symbol?: string; code?: string } | null } }) => {
  const salary = job.salary;
  if (!salary || salary.type === 'negotiable' || (!salary.min && !salary.max)) {
    return 'Thỏa thuận';
  }

  const min = salary.min ?? 0;
  const max = salary.max ?? 0;
  const code = salary.currency?.code?.toUpperCase() || 'VND';
  const sym = salary.currency?.symbol || '';

  const isUSD = code === 'USD' || sym === '$';

  // Format numbers using locales
  const minStr = isUSD ? min.toLocaleString('en-US') : min.toLocaleString('de-DE');
  const maxStr = isUSD ? max.toLocaleString('en-US') : max.toLocaleString('de-DE');

  if (isUSD) {
    return `${sym}${minStr} - ${sym}${maxStr}`;
  } else {
    // VND or other: e.g. "15.000.000 - 45.000.000 đ"
    const displaySym = sym || 'đ';
    return `${minStr} - ${maxStr} ${displaySym}`;
  }
};

export const formatLocation = (job: HrJobDetail) => {
  const parts: string[] = [];
  if (job.location?.address) parts.push(job.location.address);
  if (job.location?.ward?.name) parts.push(job.location.ward.name);
  if (job.location?.province?.name) parts.push(job.location.province.name);
  return parts.join(', ') || 'Không xác định';
};
