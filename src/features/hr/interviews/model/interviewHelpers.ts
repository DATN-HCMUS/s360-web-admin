import type { InterviewStatus } from './types';

// ─── Location mode ───────────────────────────────────────────────────────────
export type InterviewLocationMode = 'online' | 'offline';
export type CreateMode = 'single' | 'slots';

// ─── Status UI maps ──────────────────────────────────────────────────────────
export const statusColorMap: Record<string, 'default' | 'warning' | 'info' | 'success' | 'error'> = {
  pending_confirmation: 'warning',
  confirmed: 'success',
  reschedule_requested: 'info',
  completed: 'secondary',
  canceled: 'error'
};

export const statusLabelMap: Record<string, string> = {
  pending_confirmation: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  reschedule_requested: 'Yêu cầu đổi lịch',
  completed: 'Hoàn thành',
  canceled: 'Đã hủy'
};

export const eventColorMap: Record<InterviewStatus, { backgroundColor: string; borderColor: string; textColor?: string }> = {
  pending_confirmation: { backgroundColor: '#FEF3C7', borderColor: '#D97706', textColor: '#D97706' },
  confirmed: { backgroundColor: '#DCFCE7', borderColor: '#15803D', textColor: '#15803D' },
  reschedule_requested: { backgroundColor: '#E0F2FE', borderColor: '#0284C7', textColor: '#0284C7' },
  completed: { backgroundColor: '#F3E8FF', borderColor: '#7E22CE', textColor: '#7E22CE' },
  canceled: { backgroundColor: '#FEE2E2', borderColor: '#DC2626', textColor: '#DC2626' }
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

export function translateBackendError(errMsg: string, t: any): string {
  if (!errMsg) return t('hr.interviews.errors.generic', 'Đã có lỗi xảy ra, vui lòng thử lại.');

  const msg = errMsg.trim();

  if (msg.includes('must start in pending_confirmation status')) {
    return t('hr.interviews.errors.newPendingConfirmation', 'Lịch phỏng vấn mới phải bắt đầu ở trạng thái Chờ xác nhận.');
  }
  if (msg.includes('Completed or canceled interviews cannot be edited')) {
    return t('hr.interviews.errors.cannotEditTerminal', 'Không thể chỉnh sửa lịch phỏng vấn đã hoàn thành hoặc đã hủy.');
  }
  if (msg.includes('Reschedule limit exceeded')) {
    return t('hr.interviews.errors.rescheduleLimitExceeded', 'Vượt quá giới hạn dời lịch (tối đa 3 lần).');
  }
  if (msg.includes('cancelReason is required')) {
    return t('hr.interviews.errors.cancelReasonRequired', 'Vui lòng nhập lý do hủy lịch.');
  }
  if (msg.includes('Only shortlisted or interviewing applications')) {
    return t('hr.interviews.errors.ineligibleApplication', 'Chỉ hồ sơ được chọn phỏng vấn mới có thể xếp lịch.');
  }
  if (msg.includes('jobId does not match')) {
    return t('hr.interviews.errors.jobMismatch', 'Vị trí công việc không khớp với hồ sơ ứng tuyển.');
  }
  if (msg.includes('endAt must be greater than startAt')) {
    return t('hr.interviews.errors.endAtBeforeStartAt', 'Thời gian kết thúc phải lớn hơn thời gian bắt đầu.');
  }
  if (msg.includes('Interview duration must be >= 15')) {
    return t('hr.interviews.errors.durationMin', 'Thời lượng phỏng vấn tối thiểu là 15 phút.');
  }
  if (msg.includes('Either endAt or durationMinutes is required')) {
    return t('hr.interviews.errors.durationOrEndRequired', 'Yêu cầu thời gian kết thúc hoặc thời lượng phỏng vấn.');
  }
  if (msg.includes('must be at least') && msg.includes('hours from now')) {
    return t('hr.interviews.errors.minimumLeadTime', 'Thời gian bắt đầu phỏng vấn phải cách hiện tại ít nhất 2 tiếng.');
  }
  if (msg.includes('All interviewerIds must belong to active members')) {
    return t('hr.interviews.errors.invalidInterviewers', 'Người phỏng vấn không hợp lệ hoặc không thuộc công ty.');
  }
  if (msg.includes('Invalid interview status transition')) {
    return t('hr.interviews.errors.invalidTransition', 'Chuyển đổi trạng thái lịch phỏng vấn không hợp lệ.');
  }
  if (msg.includes('Time slot conflicts with an existing interview')) {
    return t('hr.interviews.errors.timeConflict', 'Thời gian phỏng vấn bị trùng với một lịch phỏng vấn khác.');
  }
  if (msg.includes('Interview not found')) {
    return t('hr.interviews.errors.notFound', 'Không tìm thấy lịch phỏng vấn.');
  }
  if (msg.includes('Company not linked')) {
    return t('hr.interviews.errors.companyNotLinked', 'Tài khoản chưa được liên kết với công ty.');
  }
  if (msg.includes('Company is not approved yet')) {
    return t('hr.interviews.errors.companyNotApproved', 'Công ty chưa được phê duyệt kích hoạt.');
  }
  if (msg.includes('Application not found')) {
    return t('hr.interviews.errors.applicationNotFound', 'Không tìm thấy hồ sơ ứng tuyển.');
  }
  if (msg.includes('Job not found')) {
    return t('hr.interviews.errors.jobNotFound', 'Không tìm thấy vị trí tuyển dụng.');
  }
  if (msg.includes('locationDetail is required')) {
    return t('hr.interviews.errors.locationRequired', 'Vui lòng nhập địa điểm hoặc link phỏng vấn.');
  }
  if (msg.includes('Invalid date or time format')) {
    return t('hr.interviews.errors.invalidDateFormat', 'Định dạng ngày hoặc giờ không hợp lệ.');
  }
  if (msg.includes('startTime must be before endTime')) {
    return t('hr.interviews.errors.startTimeBeforeEndTime', 'Giờ bắt đầu phải trước giờ kết thúc.');
  }
  if (msg.includes('chọn ít nhất một người phỏng vấn')) {
    return t('hr.interviews.errors.interviewerRequired', 'Vui lòng chọn ít nhất một người phỏng vấn trong hệ thống hoặc nhập thông tin người phỏng vấn ngoài hệ thống (Guest).');
  }

  return msg;
}
