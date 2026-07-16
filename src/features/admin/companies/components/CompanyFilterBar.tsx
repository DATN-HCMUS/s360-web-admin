import { Box, Chip, MenuItem, Paper, Select, Stack, Typography, TextField } from '@mui/material';
import { getCompanyVerificationStatusMeta } from 'shared/status/companyVerificationStatus';
import type { StatusFilter, ContextFilter, SortOption } from '../model/adminCompanyHelpers';
import { useTranslation } from 'react-i18next';

interface CompanyFilterBarProps {
  companies: { verificationStatus: string | null; reviewContext?: { type: string } }[];
  statusFilter: StatusFilter;
  contextFilter: ContextFilter;
  sortBy: SortOption;
  statusCounts: { pending: number; requiresResubmission: number; rejected: number; approved: number };
  contextCounts: { firstSubmission: number; profileUpdate: number; adminResubmission: number };
  onStatusChange: (v: StatusFilter) => void;
  onContextChange: (v: ContextFilter) => void;
  onSortChange: (v: SortOption) => void;
  searchQuery: string;
  onSearchChange: (v: string) => void;
}

export default function CompanyFilterBar({
  companies,
  statusFilter,
  contextFilter,
  sortBy,
  statusCounts,
  contextCounts,
  onStatusChange,
  onContextChange,
  onSortChange,
  searchQuery,
  onSearchChange
}: CompanyFilterBarProps) {
  const { t } = useTranslation();

  const totalStatusCount = statusCounts.pending + statusCounts.requiresResubmission + statusCounts.approved + statusCounts.rejected;
  const totalContextCount = contextCounts.firstSubmission + contextCounts.profileUpdate + contextCounts.adminResubmission;

  return (
    <Paper variant="outlined" sx={{ p: 2, mb: 2, borderRadius: 3 }}>
      <Stack spacing={1.5}>
        {/* Search & Sort Row */}
        <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap" useFlexGap>
          <TextField
            size="small"
            placeholder={t('admin.companies.searchPlaceholder', 'Tìm kiếm theo tên công ty...')}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            sx={{ flex: 1, minWidth: 240, maxWidth: 360 }}
          />
        </Stack>

        {/* Status filter */}
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
          <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ minWidth: 64 }}>
            {t('admin.companies.filterStatus', 'Trạng thái duyệt')}
          </Typography>
          {(
            [
              { value: 'all', label: `${t('admin.companies.filterAll', 'Tất cả')} (${totalStatusCount})`, meta: null },
              {
                value: 'pending_review',
                label: `${t('admin.companies.filterPendingReview', 'Chờ xét duyệt')} (${statusCounts.pending})`,
                meta: getCompanyVerificationStatusMeta('pending_review')
              },
              {
                value: 'requires_resubmission',
                label: `${t('admin.companies.filterRequiresResubmission', 'Cần bổ sung hồ sơ')} (${statusCounts.requiresResubmission})`,
                meta: getCompanyVerificationStatusMeta('requires_resubmission')
              },
              { value: 'approved', label: `${t('admin.companies.filterApproved', 'Đã chấp thuận')} (${statusCounts.approved})`, meta: getCompanyVerificationStatusMeta('approved') },
              { value: 'rejected', label: `${t('admin.companies.filterRejected', 'Đã từ chối')} (${statusCounts.rejected})`, meta: getCompanyVerificationStatusMeta('rejected') }
            ] as const
          ).map((item) => (
            <Chip
              key={item.value}
              size="small"
              label={item.label}
              color={statusFilter === item.value ? (item.meta?.chipColor ?? 'primary') : 'default'}
              variant={statusFilter === item.value ? 'filled' : 'outlined'}
              onClick={() => onStatusChange(item.value as StatusFilter)}
              clickable
              sx={{ fontWeight: statusFilter === item.value ? 700 : 500 }}
            />
          ))}
        </Stack>

        {/* Context + sort */}
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
          <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ minWidth: 64 }}>
            {t('admin.companies.filterContext', 'Loại hồ sơ')}
          </Typography>
          {(
            [
              { value: 'all', label: `${t('admin.companies.filterContextAll', 'Tất cả')} (${totalContextCount})`, color: 'primary' },
              { value: 'first_submission', label: `${t('admin.companies.filterOnboarding', 'Đăng ký mới')} (${contextCounts.firstSubmission})`, color: 'primary' },
              { value: 'admin_requested_resubmission', label: `${t('admin.companies.filterAdminRequested', 'Yêu cầu bổ sung')} (${contextCounts.adminResubmission})`, color: 'warning' },
              { value: 'profile_update_after_approved', label: `${t('admin.companies.filterProfileUpdate', 'Cập nhật thông tin')} (${contextCounts.profileUpdate})`, color: 'success' }
            ] as const
          ).map((item) => (
            <Chip
              key={item.value}
              size="small"
              label={item.label}
              color={contextFilter === item.value ? (item.color as 'primary' | 'warning' | 'success') : 'default'}
              variant={contextFilter === item.value ? 'filled' : 'outlined'}
              onClick={() => onContextChange(item.value as ContextFilter)}
              clickable
              sx={{ fontWeight: contextFilter === item.value ? 700 : 500 }}
            />
          ))}
          <Box sx={{ flex: 1 }} />
          <Select
            size="small"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            sx={{ minWidth: 190 }}
            displayEmpty
          >
            <MenuItem value="updated_desc">{t('admin.companies.sortUpdatedDesc', 'Cập nhật gần nhất')}</MenuItem>
            <MenuItem value="status_priority">{t('admin.companies.sortStatusPriority', 'Ưu tiên cần xử lý')}</MenuItem>
            <MenuItem value="name_asc">{t('admin.companies.sortNameAsc', 'Tên công ty (A-Z)')}</MenuItem>
          </Select>
        </Stack>
      </Stack>
    </Paper>
  );
}
