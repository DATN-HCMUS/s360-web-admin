import type { InterviewStatus } from './types';

// ─── Location mode ───────────────────────────────────────────────────────────
export type InterviewLocationMode = 'online' | 'offline';
export type CreateMode = 'single' | 'slots';

// ─── Status UI maps ──────────────────────────────────────────────────────────
export const statusColorMap: Record<string, 'default' | 'warning' | 'info' | 'success' | 'error'> = {
  pending_confirmation: 'warning',
  confirmed: 'info',
  reschedule_requested: 'default',
  completed: 'success',
  canceled: 'error'
};

export const statusLabelMap: Record<string, string> = {
  pending_confirmation: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  reschedule_requested: 'Yêu cầu dời lịch',
  completed: 'Hoàn thành',
  canceled: 'Đã hủy'
};

export const eventColorMap: Record<InterviewStatus, { backgroundColor: string; borderColor: string }> = {
  pending_confirmation: { backgroundColor: '#f59e0b', borderColor: '#d97706' },
  confirmed: { backgroundColor: '#3b82f6', borderColor: '#1d4ed8' },
  reschedule_requested: { backgroundColor: '#8b5cf6', borderColor: '#6d28d9' },
  completed: { backgroundColor: '#10b981', borderColor: '#059669' },
  canceled: { backgroundColor: '#ef4444', borderColor: '#dc2626' }
};

export const interviewStatusOptions: Array<{ value: InterviewStatus; label: string }> = [
  { value: 'pending_confirmation', label: 'Chờ xác nhận' },
  { value: 'confirmed', label: 'Đã xác nhận' },
  { value: 'reschedule_requested', label: 'Yêu cầu dời lịch' },
  { value: 'completed', label: 'Hoàn thành' },
  { value: 'canceled', label: 'Đã hủy' }
];

export const allowedStatusTransitions: Record<InterviewStatus, InterviewStatus[]> = {
  pending_confirmation: ['pending_confirmation', 'confirmed', 'reschedule_requested', 'canceled'],
  confirmed: ['confirmed', 'completed', 'reschedule_requested', 'canceled'],
  reschedule_requested: ['reschedule_requested', 'pending_confirmation', 'canceled'],
  completed: ['completed'],
  canceled: ['canceled']
};

// ─── Pure date/time helpers ───────────────────────────────────────────────────
export function toDateInputValue(value: Date): string {
  const date = new Date(value);
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function toIsoDateTime(date: string, time: string): string {
  const [year, month, day] = date.split('-').map(Number);
  const [hour, minute] = time.split(':').map(Number);
  return new Date(year, month - 1, day, hour, minute, 0, 0).toISOString();
}

export function toUtcDateAndTime(date: string, time: string): { date: string; time: string } {
  const iso = toIsoDateTime(date, time);
  return { date: iso.slice(0, 10), time: iso.slice(11, 16) };
}

export function addMinutesToIso(isoDateTime: string, minutes: number): string {
  const start = new Date(isoDateTime);
  if (Number.isNaN(start.getTime())) return isoDateTime;
  return new Date(start.getTime() + minutes * 60000).toISOString();
}

export function toDisplayDate(value: string): Date {
  return new Date(value);
}

export function toTimeInputValue(value: string): string {
  const date = toDisplayDate(value);
  if (Number.isNaN(date.getTime())) return '09:00';
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

export function formatTimeRange(startAt: string, endAt: string, locale = 'vi-VN'): string {
  const start = toDisplayDate(startAt);
  const end = toDisplayDate(endAt);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return locale.startsWith('en') ? 'Time TBD' : 'Chưa xác định giờ';
  const fmt = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', hour12: false });
  return `${fmt.format(start)} - ${fmt.format(end)}`;
}

export function formatDateLabel(date: Date, locale = 'vi-VN'): string {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }).format(date);
}

export function getLocalDayStart(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
}

export function isSameLocalDay(a: string, b: Date): boolean {
  const dateA = toDisplayDate(a);
  if (Number.isNaN(dateA.getTime())) return false;
  return dateA.getFullYear() === b.getFullYear() && dateA.getMonth() === b.getMonth() && dateA.getDate() === b.getDate();
}

export function isSameLocalDate(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function isInterviewableCandidateStatus(status: string): boolean {
  const normalized = String(status || '')
    .trim()
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase();
  return normalized === 'passedcv' || normalized === 'interview';
}
