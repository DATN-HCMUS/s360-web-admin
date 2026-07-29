/**
 * Unit tests for src/features/hr/jobs/utils/publishDateUtils.ts
 *
 * Tests date/time utility helpers used in the HR job publish-date scheduling
 * feature of the Web Admin portal.
 *
 * Run with:
 *   yarn test:coverage --reporter=verbose
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  isJobPublished,
  getPublishStatusText,
  datetimeLocalToISO,
  isoToDatetimeLocal,
  getPublishStatusColor,
  getPublishStatusIcon,
  getPublishStatusState,
  formatPublishDateForDisplay,
} from '../publishDateUtils';

// ---------------------------------------------------------------------------
// isJobPublished
// ---------------------------------------------------------------------------

describe('isJobPublished', () => {
  it('returns true when publishDate is null', () => {
    expect(isJobPublished(null)).toBe(true);
  });

  it('returns true when publishDate is undefined', () => {
    expect(isJobPublished(undefined)).toBe(true);
  });

  it('returns true when publishDate is an empty string', () => {
    expect(isJobPublished('')).toBe(true);
  });

  it('returns true when publishDate is an invalid date string', () => {
    expect(isJobPublished('not-a-date')).toBe(true);
  });

  it('returns true when publishDate is in the past', () => {
    const pastDate = new Date(Date.now() - 10_000).toISOString();
    expect(isJobPublished(pastDate)).toBe(true);
  });

  it('returns false when publishDate is in the future', () => {
    const futureDate = new Date(Date.now() + 10_000_000).toISOString();
    expect(isJobPublished(futureDate)).toBe(false);
  });

  it('returns true when publishDate is exactly now (boundary)', () => {
    // A date slightly in the past (1ms ago) should be published
    const justNow = new Date(Date.now() - 1).toISOString();
    expect(isJobPublished(justNow)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// getPublishStatusText
// ---------------------------------------------------------------------------

describe('getPublishStatusText', () => {
  it('returns "Đã đăng" for null publishDate', () => {
    expect(getPublishStatusText(null)).toBe('Đã đăng');
  });

  it('returns "Đã đăng" for past publishDate', () => {
    const past = new Date(Date.now() - 10_000).toISOString();
    expect(getPublishStatusText(past)).toBe('Đã đăng');
  });

  it('returns scheduling text for future publishDate', () => {
    const future = new Date(Date.now() + 10_000_000).toISOString();
    const result = getPublishStatusText(future);
    expect(result).toContain('Lên lịch lúc');
  });

  it('returns "Đã đăng" for invalid date string', () => {
    expect(getPublishStatusText('invalid-date')).toBe('Đã đăng');
  });
});

// ---------------------------------------------------------------------------
// datetimeLocalToISO
// ---------------------------------------------------------------------------

describe('datetimeLocalToISO', () => {
  it('returns empty string for empty input', () => {
    expect(datetimeLocalToISO('')).toBe('');
  });

  it('converts a valid datetime-local string to ISO format', () => {
    const result = datetimeLocalToISO('2026-03-15T09:30');
    expect(result).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
    expect(result).toContain('2026');
  });

  it('returns empty string for an invalid datetime-local string', () => {
    expect(datetimeLocalToISO('not-a-datetime')).toBe('');
  });
});

// ---------------------------------------------------------------------------
// isoToDatetimeLocal
// ---------------------------------------------------------------------------

describe('isoToDatetimeLocal', () => {
  it('returns empty string for null input', () => {
    expect(isoToDatetimeLocal(null)).toBe('');
  });

  it('returns empty string for undefined input', () => {
    expect(isoToDatetimeLocal(undefined)).toBe('');
  });

  it('returns empty string for empty string input', () => {
    expect(isoToDatetimeLocal('')).toBe('');
  });

  it('returns empty string for invalid ISO string', () => {
    expect(isoToDatetimeLocal('invalid')).toBe('');
  });

  it('converts a valid ISO string to datetime-local format', () => {
    // 2026-03-15T09:30:00.000Z → "2026-03-15T09:30"
    const result = isoToDatetimeLocal('2026-03-15T09:30:00.000Z');
    expect(result).toBe('2026-03-15T09:30');
  });

  it('pads month and day with leading zeros', () => {
    const result = isoToDatetimeLocal('2026-01-05T08:05:00.000Z');
    expect(result).toBe('2026-01-05T08:05');
  });
});

// ---------------------------------------------------------------------------
// getPublishStatusColor
// ---------------------------------------------------------------------------

describe('getPublishStatusColor', () => {
  it('returns "success" for published job (no publish date)', () => {
    expect(getPublishStatusColor(null)).toBe('success');
  });

  it('returns "success" for past publish date', () => {
    const past = new Date(Date.now() - 10_000).toISOString();
    expect(getPublishStatusColor(past)).toBe('success');
  });

  it('returns "warning" for future publish date', () => {
    const future = new Date(Date.now() + 10_000_000).toISOString();
    expect(getPublishStatusColor(future)).toBe('warning');
  });
});

// ---------------------------------------------------------------------------
// getPublishStatusIcon
// ---------------------------------------------------------------------------

describe('getPublishStatusIcon', () => {
  it('returns green circle for published job', () => {
    expect(getPublishStatusIcon(null)).toBe('🟢');
  });

  it('returns yellow circle for scheduled job', () => {
    const future = new Date(Date.now() + 10_000_000).toISOString();
    expect(getPublishStatusIcon(future)).toBe('🟡');
  });
});

// ---------------------------------------------------------------------------
// getPublishStatusState
// ---------------------------------------------------------------------------

describe('getPublishStatusState', () => {
  it('returns published state for null publishDate', () => {
    const state = getPublishStatusState(null);
    expect(state.published).toBe(true);
    expect(state.label).toBe('Đã đăng');
    expect(state.color).toBe('success');
    expect(state.icon).toBe('🟢');
  });

  it('returns scheduled state for future publishDate', () => {
    const future = new Date(Date.now() + 10_000_000).toISOString();
    const state = getPublishStatusState(future);
    expect(state.published).toBe(false);
    expect(state.label).toBe('Đã lên lịch');
    expect(state.color).toBe('warning');
    expect(state.icon).toBe('🟡');
  });
});

// ---------------------------------------------------------------------------
// formatPublishDateForDisplay
// ---------------------------------------------------------------------------

describe('formatPublishDateForDisplay', () => {
  it('returns "Đăng ngay lập tức" for null input', () => {
    expect(formatPublishDateForDisplay(null)).toBe('Đăng ngay lập tức');
  });

  it('returns "Đăng ngay lập tức" for undefined input', () => {
    expect(formatPublishDateForDisplay(undefined)).toBe('Đăng ngay lập tức');
  });

  it('returns "Ngày không hợp lệ" for invalid date string', () => {
    expect(formatPublishDateForDisplay('invalid')).toBe('Ngày không hợp lệ');
  });

  it('returns a formatted date string for a valid ISO date', () => {
    const result = formatPublishDateForDisplay('2026-03-15T09:30:00.000Z');
    // Should contain some date components (not checking exact locale format)
    expect(typeof result).toBe('string');
    expect(result).not.toBe('Đăng ngay lập tức');
    expect(result).not.toBe('Ngày không hợp lệ');
  });
});
