import {
  Avatar,
  Box,
  Chip,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
  TablePagination
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import ReplayIcon from '@mui/icons-material/Replay';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { DataEmptyState } from 'shared/ui/components/DataStates';
import { formatDateTimeSafe } from 'shared/formatters/dateTime';
import { getCompanyVerificationStatusMeta, normalizeCompanyVerificationStatus } from 'shared/status/companyVerificationStatus';
import type { AdminCompanyItem } from '../model/types';
import type { ReasonActionType } from '../model/adminCompanyHelpers';
import { useTranslation } from 'react-i18next';
import {
  formatChangedField,
  getCardAdminNote,
  getLastAdminActionAt,
  getReviewContextMeta,
  shouldShowResubmissionHighlight
} from '../model/adminCompanyHelpers';

interface CompanyReviewTableProps {
  companies: AdminCompanyItem[];
  isApprovePending: boolean;
  onViewDetails: (company: AdminCompanyItem) => void;
  onApprove: (company: AdminCompanyItem) => void;
  onOpenReasonDialog: (company: AdminCompanyItem, action: ReasonActionType) => void;
  page: number;
  limit: number;
  totalCount: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}

export default function CompanyReviewTable({
  companies,
  isApprovePending,
  onViewDetails,
  onApprove,
  onOpenReasonDialog,
  page,
  limit,
  totalCount,
  onPageChange,
  onLimitChange
}: CompanyReviewTableProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  return (
    <Paper variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden' }}>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: 'action.hover' }}>
              <TableCell sx={{ fontWeight: 700, width: 48 }}>#</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>{t('admin.companies.colCompany', 'Công ty')}</TableCell>
              <TableCell sx={{ fontWeight: 700, width: 140 }}>{t('admin.companies.colStatus', 'Trạng thái duyệt')}</TableCell>
              <TableCell sx={{ fontWeight: 700, width: 160 }}>{t('admin.companies.colContext', 'Loại hồ sơ')}</TableCell>
              <TableCell sx={{ fontWeight: 700, width: 180 }}>{t('admin.companies.colChangedFields', 'Trường thay đổi')}</TableCell>
              <TableCell sx={{ fontWeight: 700, width: 150 }}>{t('admin.companies.colUpdated', 'Cập nhật')}</TableCell>
              <TableCell sx={{ fontWeight: 700, width: 160 }} align="right">
                {t('admin.companies.colActions', 'Thao tác')}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {companies.length === 0 && (
              <TableRow>
                <TableCell colSpan={7}>
                  <DataEmptyState message={t('admin.companies.noCompanies')} sx={{ py: 4 }} />
                </TableCell>
              </TableRow>
            )}
            {companies.map((company, idx) => {
              const normalizedStatus = normalizeCompanyVerificationStatus(company.verificationStatus);
              const statusMeta = getCompanyVerificationStatusMeta(company.verificationStatus);
              const translatedStatusLabel = t(`admin.companies.status.${normalizedStatus}`, statusMeta.label);
              const contextMeta = getReviewContextMeta(company, t);
              const allowApprove = normalizedStatus !== 'approved';
              const allowResubmission = normalizedStatus === 'pending_review' || normalizedStatus === 'rejected';
              const allowReject = normalizedStatus === 'pending_review';
              const hasChangedFields = shouldShowResubmissionHighlight(company);
              const adminNote = getCardAdminNote(company);
              const logoUrl = typeof company.logoUrl === 'string' && company.logoUrl.startsWith('http') ? company.logoUrl : undefined;
              const rowIndex = page * limit + idx + 1;

              return (
                <TableRow key={company.id} hover sx={{ verticalAlign: 'middle' }}>
                  <TableCell>
                    <Typography variant="caption" color="text.disabled">
                      {rowIndex}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Stack direction="row" spacing={1.25} alignItems="center">
                      <Avatar
                        src={logoUrl}
                        alt={company.name}
                        variant="rounded"
                        imgProps={{
                          style: { objectFit: 'contain', padding: '3px', backgroundColor: '#fff' }
                        }}
                        sx={{
                          width: 40,
                          height: 40,
                          borderRadius: 1.5,
                          bgcolor: alpha(theme.palette.primary.main, 0.1),
                          color: 'primary.main',
                          fontWeight: 700,
                          fontSize: '0.85rem',
                          border: '1px solid',
                          borderColor: 'divider',
                          flexShrink: 0
                        }}
                      >
                        {company.name.charAt(0).toUpperCase()}
                      </Avatar>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="body2" fontWeight={700} noWrap sx={{ maxWidth: 200 }}>
                          {company.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" noWrap sx={{ maxWidth: 200, display: 'block' }}>
                          {company.jobIndustry?.name ?? '—'}
                        </Typography>
                        {adminNote && (
                          <Tooltip title={adminNote}>
                            <Typography variant="caption" color="warning.dark" noWrap sx={{ maxWidth: 200, display: 'block' }}>
                              ⚠ {adminNote.slice(0, 50)}
                              {adminNote.length > 50 ? '…' : ''}
                            </Typography>
                          </Tooltip>
                        )}
                      </Box>
                    </Stack>
                  </TableCell>

                  <TableCell>
                    <Chip size="small" label={translatedStatusLabel} color={statusMeta.chipColor} variant="outlined" />
                  </TableCell>

                  <TableCell>
                    <Chip size="small" label={contextMeta.label} color={contextMeta.color} variant="filled" />
                  </TableCell>

                  <TableCell>
                    {hasChangedFields ? (
                      <Tooltip title={company.resubmissionChangedFields.map((f) => formatChangedField(f, t)).join(', ')}>
                        <Typography variant="caption" color="warning.dark" sx={{ cursor: 'default' }}>
                          {t('admin.companies.changedFieldsCount', '{{count}} trường đã đổi', { count: company.resubmissionChangedFields.length })}
                        </Typography>
                      </Tooltip>
                    ) : (
                      <Typography variant="caption" color="text.disabled">
                        —
                      </Typography>
                    )}
                  </TableCell>

                  <TableCell>
                    <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                      {formatDateTimeSafe(getLastAdminActionAt(company) ?? company.updatedAt ?? null, { fallback: t('common.none', 'Không có') })}
                    </Typography>
                  </TableCell>

                  <TableCell align="right">
                    <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                      <Tooltip title={t('admin.companies.tooltipViewDetails', 'Xem chi tiết')}>
                        <IconButton size="small" onClick={() => onViewDetails(company)}>
                          <InfoOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      {allowApprove && (
                        <Tooltip title={t('admin.companies.approve', 'Duyệt')}>
                          <IconButton size="small" color="success" onClick={() => void onApprove(company)} disabled={isApprovePending}>
                            <CheckCircleOutlineIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                      {allowResubmission && (
                        <Tooltip
                          title={
                            company.reviewContext?.type === 'profile_update_after_approved'
                              ? t('admin.companies.tooltipEditRequest', 'Yêu cầu chỉnh sửa')
                              : normalizedStatus === 'rejected'
                                ? t('admin.companies.tooltipReopen', 'Mở lại')
                                : t('admin.companies.tooltipResubmit', 'Yêu cầu nộp lại')
                          }
                        >
                          <IconButton size="small" color="warning" onClick={() => onOpenReasonDialog(company, 'resubmission')}>
                            <ReplayIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                      {allowReject && (
                        <Tooltip
                          title={
                            company.reviewContext?.type === 'profile_update_after_approved'
                              ? t('admin.companies.tooltipRejectUpdate', 'Từ chối cập nhật')
                              : t('admin.companies.tooltipReject', 'Từ chối')
                          }
                        >
                          <IconButton size="small" color="error" onClick={() => onOpenReasonDialog(company, 'reject')}>
                            <CancelOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Stack>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        component="div"
        count={totalCount}
        page={page}
        onPageChange={(_, newPage) => onPageChange(newPage)}
        rowsPerPage={limit}
        onRowsPerPageChange={(e) => {
          onLimitChange(parseInt(e.target.value, 10));
        }}
        rowsPerPageOptions={[10, 25, 50]}
        labelRowsPerPage={t('common.rowsPerPage', 'Số dòng mỗi trang:')}
        labelDisplayedRows={({ from, to, count }) =>
          `${from}–${to} ${t('common.of', 'trong')} ${count !== -1 ? count : `${t('common.moreThan', 'hơn')} ${to}`}`
        }
      />
    </Paper>
  );
}
