import { normalizeCompanyVerificationStatus } from 'shared/status/companyVerificationStatus';
import type { AdminCompanyItem } from './types';

export type StatusFilter = 'all' | 'pending_review' | 'requires_resubmission' | 'rejected' | 'approved';
export type ContextFilter = 'all' | 'first_submission' | 'profile_update_after_approved' | 'admin_requested_resubmission';
export type ReasonActionType = 'reject' | 'resubmission';
export type SortOption = 'updated_desc' | 'status_priority' | 'name_asc';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const formatChangedField = (field: string, t?: any): string => {
  if (t) {
    const keyMap: Record<string, string> = {
      company_name: 'admin.companies.dialogFieldCompanyName',
      contact_email: 'admin.companies.dialogFieldContactEmail',
      website_url: 'admin.companies.dialogFieldWebsite',
      address: 'admin.companies.dialogFieldAddress',
      description: 'admin.companies.dialogDescription',
      job_industry_id: 'admin.companies.dialogFieldIndustry',
      employee_count: 'admin.companies.dialogFieldEmployeeCount',
      working_days: 'admin.companies.dialogFieldWorkingDays',
      primary_domain: 'admin.companies.dialogFieldDomain',
      tax_code: 'admin.companies.legalTaxCode',
      business_license_url: 'admin.companies.legalLicense'
    };
    if (keyMap[field]) return t(keyMap[field]);
  }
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

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const getReviewContextMeta = (
  company: AdminCompanyItem,
  t?: any
): { label: string; color: 'default' | 'primary' | 'info' | 'warning' | 'success' } => {
  const contextType = company.reviewContext?.type ?? 'unknown';
  if (contextType === 'first_submission') {
    return { label: t ? t('admin.companies.context.first_submission', 'Đăng ký mới') : 'Đăng ký mới', color: 'primary' };
  }
  if (contextType === 'admin_requested_resubmission') {
    return { label: t ? t('admin.companies.context.admin_requested_resubmission', 'Yêu cầu bổ sung') : 'Yêu cầu bổ sung', color: 'warning' };
  }
  if (contextType === 'profile_update_after_approved') {
    return { label: t ? t('admin.companies.context.profile_update_after_approved', 'Cập nhật thông tin') : 'Cập nhật thông tin', color: 'success' };
  }
  const normStatus = normalizeCompanyVerificationStatus(company.verificationStatus);
  if (normStatus === 'requires_resubmission' || normStatus === 'rejected') {
    return { label: t ? t('admin.companies.context.admin_requested_resubmission', 'Yêu cầu bổ sung') : 'Yêu cầu bổ sung', color: 'warning' };
  }
  return { label: t ? t('admin.companies.context.first_submission', 'Đăng ký mới') : 'Đăng ký mới', color: 'primary' };
};

export const shouldShowResubmissionHighlight = (company: AdminCompanyItem): boolean =>
  normalizeCompanyVerificationStatus(company.verificationStatus) === 'pending_review' &&
  (company.reviewContext?.type === 'admin_requested_resubmission' || company.reviewContext?.type === 'profile_update_after_approved') &&
  company.resubmissionChangedFields.length > 0;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const formatValueForDisplay = (value?: string | null, t?: any): string => {
  const normalized = String(value ?? '').trim();
  const noneStr = t ? t('common.none', 'Không có') : 'Không có';
  return normalized.length > 0 ? normalized : noneStr;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const extractLegalDocValue = (docs: Record<string, unknown> | null, key: string, t?: any): string => {
  const noneStr = t ? t('common.none', 'Không có') : 'Không có';
  if (!docs) return noneStr;
  const raw = String(docs[key] ?? '').trim();
  return raw.length > 0 ? raw : noneStr;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const stripHtmlTags = (value?: string | null, t?: any): string => {
  const raw = String(value ?? '');
  const normalized = raw
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const noneStr = t ? t('common.none', 'Không có') : 'Không có';
  return normalized.length > 0 ? normalized : noneStr;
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
