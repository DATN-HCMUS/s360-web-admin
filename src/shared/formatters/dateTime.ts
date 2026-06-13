export interface FormatDateTimeOptions {
  locale?: string;
  fallback?: string;
  formatOptions?: Intl.DateTimeFormatOptions;
}

const DEFAULT_OPTIONS: Intl.DateTimeFormatOptions = {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit'
};

export const formatDateTimeSafe = (
  value?: string | Date | null,
  options: FormatDateTimeOptions = {}
): string => {
  const { locale = 'vi-VN', fallback = '-', formatOptions = DEFAULT_OPTIONS } = options;
  if (!value) return fallback;

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;

  return date.toLocaleString(locale, formatOptions);
};
