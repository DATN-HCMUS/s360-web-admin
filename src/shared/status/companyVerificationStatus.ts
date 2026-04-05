import type { AlertColor } from '@mui/material';

export type CompanyVerificationStatusNormalized =
  | 'unverified'
  | 'pending_review'
  | 'requires_resubmission'
  | 'approved'
  | 'rejected'
  | 'unknown';

export type CompanyStatusChipColor = 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';

export interface CompanyVerificationStatusMeta {
  key: CompanyVerificationStatusNormalized;
  label: string;
  chipColor: CompanyStatusChipColor;
  alertSeverity: AlertColor;
}

const STATUS_META: Record<CompanyVerificationStatusNormalized, CompanyVerificationStatusMeta> = {
  unverified: {
    key: 'unverified',
    label: 'Unverified',
    chipColor: 'default',
    alertSeverity: 'info'
  },
  pending_review: {
    key: 'pending_review',
    label: 'Pending Review',
    chipColor: 'info',
    alertSeverity: 'info'
  },
  requires_resubmission: {
    key: 'requires_resubmission',
    label: 'Needs Resubmission',
    chipColor: 'warning',
    alertSeverity: 'warning'
  },
  approved: {
    key: 'approved',
    label: 'Approved',
    chipColor: 'success',
    alertSeverity: 'success'
  },
  rejected: {
    key: 'rejected',
    label: 'Rejected',
    chipColor: 'error',
    alertSeverity: 'error'
  },
  unknown: {
    key: 'unknown',
    label: 'Unknown',
    chipColor: 'default',
    alertSeverity: 'info'
  }
};

export const normalizeCompanyVerificationStatus = (value?: string | null): CompanyVerificationStatusNormalized => {
  const normalized = value?.trim().toLowerCase() ?? '';

  if (normalized === 'unverified') return 'unverified';
  if (normalized === 'pending_review') return 'pending_review';
  if (normalized === 'requires_resubmission') return 'requires_resubmission';
  if (normalized === 'approved') return 'approved';
  if (normalized === 'rejected') return 'rejected';
  return 'unknown';
};

export const getCompanyVerificationStatusMeta = (value?: string | null): CompanyVerificationStatusMeta => {
  const normalized = normalizeCompanyVerificationStatus(value);
  return STATUS_META[normalized];
};
