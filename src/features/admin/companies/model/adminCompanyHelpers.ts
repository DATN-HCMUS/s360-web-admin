import { normalizeCompanyVerificationStatus } from 'shared/status/companyVerificationStatus';
import type { AdminCompanyItem } from './types';

export type StatusFilter = 'all' | 'pending_review' | 'requires_resubmission' | 'rejected' | 'approved';
export type ContextFilter = 'all' | 'first_submission' | 'profile_update_after_approved' | 'admin_requested_resubmission';
export type ReasonActionType = 'reject' | 'resubmission';
export type SortOption = 'updated_desc' | 'status_priority' | 'name_asc';

export const formatChangedField = (field: string): string => {
  const labelMap: Record<string, string> = {
    company_name: 'Tên công ty',
    contact_email: 'Email liên hệ',
    website_url: 'Website',
    address: 'Địa chỉ',
    description: 'Mô tả',
    job_industry_id: 'Ngành nghề',
    employee_count: 'Quy mô công ty',
    working_days: 'Ngày làm việc',
    primary_domain: 'Tên miền chính',
    tax_code: 'Mã số thuế',
    business_license_url: 'Giấy phép kinh doanh'
  };
  return labelMap[field] ?? field.replace(/_/g, ' ');
};

export const getLastAdminActionAt = (company: AdminCompanyItem): string | null =>
  company.previousAdminReviewedAt ?? company.reviewedAt ?? null;

export const getCardAdminNote = (company: AdminCompanyItem): string | null => {
  const status = normalizeCompanyVerificationStatus(company.verificationStatus);
  const contextType = company.reviewContext?.type;

  if (status === 'requires_resubmission') return company.reviewReason ?? company.previousAdminNote ?? null;
  if (status === 'pending_review' && contextType === 'admin_requested_resubmission') return company.previousAdminNote ?? null;
  return null;
};

export const getReviewContextMeta = (
  company: AdminCompanyItem
): { label: string; color: 'default' | 'primary' | 'info' | 'warning' | 'success' } => {
  const contextType = company.reviewContext?.type ?? 'unknown';
  if (contextType === 'first_submission') return { label: 'Onboarding mới', color: 'primary' };
  if (contextType === 'admin_requested_resubmission') return { label: 'Admin yêu cầu nộp lại', color: 'warning' };
  if (contextType === 'profile_update_after_approved') return { label: 'Cập nhật hồ sơ', color: 'success' };
  return { label: 'Chưa phân loại', color: 'default' };
};

export const shouldShowResubmissionHighlight = (company: AdminCompanyItem): boolean =>
  normalizeCompanyVerificationStatus(company.verificationStatus) === 'pending_review' &&
  (company.reviewContext?.type === 'admin_requested_resubmission' || company.reviewContext?.type === 'profile_update_after_approved') &&
  company.resubmissionChangedFields.length > 0;

export const formatValueForDisplay = (value?: string | null): string => {
  const normalized = String(value ?? '').trim();
  return normalized.length > 0 ? normalized : 'Không có';
};

export const extractLegalDocValue = (docs: Record<string, unknown> | null, key: string): string => {
  if (!docs) return 'Không có';
  const raw = String(docs[key] ?? '').trim();
  return raw.length > 0 ? raw : 'Không có';
};

export const stripHtmlTags = (value?: string | null): string => {
  const raw = String(value ?? '');
  const normalized = raw
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return normalized.length > 0 ? normalized : 'Không có';
};

export const normalizeHttpUrl = (value?: string | null): string | null => {
  const raw = String(value ?? '').trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (!['http:', 'https:'].includes(parsed.protocol)) return null;
    return parsed.toString();
  } catch {
    return null;
  }
};

export const normalizeEmail = (value?: string | null): string | null => {
  const raw = String(value ?? '').trim();
  if (!raw) return null;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw) ? raw : null;
};
