/**
 * Publish date helpers for HR jobs.
 */

export const isJobPublished = (publishDate?: string | null): boolean => {
  if (!publishDate) return true;

  const publishTime = new Date(publishDate);
  if (Number.isNaN(publishTime.getTime())) return true;

  return publishTime <= new Date();
};

export const getPublishStatusText = (publishDate?: string | null, locale = 'vi-VN'): string => {
  if (!publishDate || isJobPublished(publishDate)) {
    return 'Đã đăng';
  }

  const publishTime = new Date(publishDate);
  if (Number.isNaN(publishTime.getTime())) {
    return 'Đã đăng';
  }

  return `Lên lịch lúc ${publishTime.toLocaleString(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  })}`;
};

export const datetimeLocalToISO = (datetimeLocal: string): string => {
  if (!datetimeLocal) return '';

  const date = new Date(datetimeLocal);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
};

export const isoToDatetimeLocal = (isoString?: string | null): string => {
  if (!isoString) return '';

  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';

  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  const hours = String(date.getUTCHours()).padStart(2, '0');
  const minutes = String(date.getUTCMinutes()).padStart(2, '0');

  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

export const getPublishStatusColor = (publishDate?: string | null): 'success' | 'warning' => {
  return isJobPublished(publishDate) ? 'success' : 'warning';
};

export const getPublishStatusIcon = (publishDate?: string | null): string => {
  return isJobPublished(publishDate) ? '🟢' : '🟡';
};

export const getPublishStatusState = (publishDate?: string | null) => {
  const published = isJobPublished(publishDate);

  return {
    published,
    label: published ? 'Đã đăng' : 'Đã lên lịch',
    color: published ? ('success' as const) : ('warning' as const),
    icon: published ? '🟢' : '🟡'
  };
};

export const formatPublishDateForDisplay = (datetimeLocal?: string | null, locale = 'vi-VN'): string => {
  if (!datetimeLocal) return 'Đăng ngay lập tức';

  const date = new Date(datetimeLocal);
  if (Number.isNaN(date.getTime())) return 'Ngày không hợp lệ';

  return date.toLocaleString(locale, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
};
