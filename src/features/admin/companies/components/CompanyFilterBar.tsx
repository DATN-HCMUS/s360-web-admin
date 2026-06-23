import { Box, Chip, MenuItem, Paper, Select, Stack, Typography } from '@mui/material';
import { getCompanyVerificationStatusMeta } from 'shared/status/companyVerificationStatus';
import type { StatusFilter, ContextFilter, SortOption } from '../model/adminCompanyHelpers';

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
  onSortChange
}: CompanyFilterBarProps) {
  return (
    <Paper variant="outlined" sx={{ p: 2, mb: 2, borderRadius: 3 }}>
      <Stack spacing={1.5}>
        {/* Status filter */}
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
          <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ minWidth: 64 }}>
            Trạng thái
          </Typography>
          {(
            [
              { value: 'all', label: `Tất cả (${companies.length})`, meta: null },
              {
                value: 'pending_review',
                label: `Chờ duyệt (${statusCounts.pending})`,
                meta: getCompanyVerificationStatusMeta('pending_review')
              },
              {
                value: 'requires_resubmission',
                label: `Cần nộp lại (${statusCounts.requiresResubmission})`,
                meta: getCompanyVerificationStatusMeta('requires_resubmission')
              },
              { value: 'approved', label: `Đã duyệt (${statusCounts.approved})`, meta: getCompanyVerificationStatusMeta('approved') },
              { value: 'rejected', label: `Đã từ chối (${statusCounts.rejected})`, meta: getCompanyVerificationStatusMeta('rejected') }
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
            Ngữ cảnh
          </Typography>
          {(
            [
              { value: 'all', label: `Tất cả (${companies.length})`, color: 'primary' },
              { value: 'first_submission', label: `Onboarding mới (${contextCounts.firstSubmission})`, color: 'primary' },
              { value: 'admin_requested_resubmission', label: `Admin yêu cầu (${contextCounts.adminResubmission})`, color: 'warning' },
              { value: 'profile_update_after_approved', label: `Cập nhật hồ sơ (${contextCounts.profileUpdate})`, color: 'success' }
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
            <MenuItem value="updated_desc">Cập nhật gần nhất</MenuItem>
            <MenuItem value="status_priority">Ưu tiên trạng thái</MenuItem>
            <MenuItem value="name_asc">Tên công ty (A-Z)</MenuItem>
          </Select>
        </Stack>
      </Stack>
    </Paper>
  );
}
