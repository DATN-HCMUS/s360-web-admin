import type { HrScholarship as Scholarship } from '../model/types';

export const scholarshipStatusOptions: Array<{ value: Scholarship['status']; label: string }> = [
  { value: 'draft', label: 'Nháp' },
  { value: 'pending', label: 'Chờ duyệt' },
  { value: 'active', label: 'Đang mở' },
  { value: 'expired', label: 'Hết hạn' },
  { value: 'closed', label: 'Đã đóng' }
];

export const asString = (value: unknown): string => (typeof value === 'string' ? value : '');

export const asNumber = (value: unknown, fallback = 0): number => {
  const normalized = typeof value === 'string' ? Number(value) : typeof value === 'number' ? value : NaN;
  return Number.isFinite(normalized) ? normalized : fallback;
};

export const asNumberOrUndefined = (value: unknown): number | undefined => {
  if (value === null || value === undefined || value === '') return undefined;
  const normalized = typeof value === 'string' ? Number(value) : typeof value === 'number' ? value : NaN;
  return Number.isFinite(normalized) ? normalized : undefined;
};

export const normalizeDateInput = (value: unknown): string => {
  const dateValue = asString(value);
  if (!dateValue) return '';
  return dateValue.length >= 10 ? dateValue.slice(0, 10) : dateValue;
};

export const normalizeStringArray = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === 'string') return item.trim();
        if (!item || typeof item !== 'object') return '';
        const record = item as Record<string, unknown>;
        return asString(record.title) || asString(record.name) || asString(record.value);
      })
      .filter(Boolean);
  }

  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
};
