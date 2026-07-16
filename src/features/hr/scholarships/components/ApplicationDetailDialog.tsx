import { Button, Chip, Dialog, DialogActions, DialogContent, Divider, Link, MenuItem, Stack, TextField, Typography } from '@mui/material';
import DialogHeader from 'shared/ui/components/DialogHeader';
import { DataEmptyState, DataLoadingState } from 'shared/ui/components/DataStates';
import { formatDateTimeSafe } from 'shared/formatters/dateTime';
import type { HrApplicationActionStatus, HrScholarshipApplicationDetail } from 'features/hr/scholarships';
import { useTranslation } from 'react-i18next';
import { applicationActionStatusOptions, getApplicationStatusColor, getApplicationStatusLabel } from '../constants/applicationStatus';

interface ApplicationDetailDialogProps {
  open: boolean;
  onClose: () => void;
  isLoading: boolean;
  applicationDetail: HrScholarshipApplicationDetail | null | undefined;
  nextStatus: HrApplicationActionStatus;
  onNextStatusChange: (value: HrApplicationActionStatus) => void;
  statusFeedback: string;
  onStatusFeedbackChange: (value: string) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
}

const ApplicationDetailDialog = ({
  open,
  onClose,
  isLoading,
  applicationDetail,
  nextStatus,
  onNextStatusChange,
  statusFeedback,
  onStatusFeedbackChange,
  onSubmit,
  isSubmitting
}: ApplicationDetailDialogProps) => {
  const { t } = useTranslation();
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogHeader title={t('scholarships.applicationTitle')} onClose={onClose} />
      <DialogContent dividers sx={{ pt: 2 }}>
        {isLoading ? (
          <DataLoadingState message={t('scholarships.loadingApplication')} sx={{ py: 2 }} />
        ) : !applicationDetail ? (
          <DataEmptyState title={t('scholarships.applicationNotFound')} message={t('scholarships.applicationNotFoundMessage', 'Không tìm thấy đơn ứng tuyển.')} sx={{ py: 2 }} />
        ) : (
          <Stack spacing={2} sx={{ pt: 0.5 }}>
            <Stack spacing={0.5}>
              <Typography variant="subtitle2">{t('scholarships.tableHeaderCandidate', 'Ứng viên')}</Typography>
              <Typography variant="body2">{applicationDetail.studentFullName || t('scholarships.unknownCandidate', 'Ứng viên chưa rõ')}</Typography>
              <Typography variant="body2" color="text.secondary">
                {applicationDetail.studentEmail || '-'}
              </Typography>
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center">
              <Typography variant="subtitle2">{t('scholarships.currentStatusLabel', 'Trạng thái hiện tại:')}</Typography>
              <Chip
                label={getApplicationStatusLabel(applicationDetail.status, t)}
                color={getApplicationStatusColor(applicationDetail.status)}
                size="small"
              />
            </Stack>

            <Typography variant="body2">{t('scholarships.submittedAtLabel', 'Thời điểm nộp: ')}{formatDateTimeSafe(applicationDetail.submittedAt)}</Typography>
            <Typography variant="body2">{t('scholarships.decisionDateLabel', 'Ngày quyết định: ')}{formatDateTimeSafe(applicationDetail.decisionDate)}</Typography>
            <Typography variant="body2">{t('scholarships.updatedAtLabel', 'Cập nhật lúc: ')}{formatDateTimeSafe(applicationDetail.updatedAt)}</Typography>
            <Typography variant="body2">
              {t('scholarships.awardedAmountLabel', 'Số tiền trao: ')}{applicationDetail.awardedAmount !== null ? applicationDetail.awardedAmount.toLocaleString() : '-'}
            </Typography>
            <Typography variant="body2">{t('common.note', 'Ghi chú')}: {applicationDetail.note || '-'}</Typography>
            <Typography variant="body2">
              {t('scholarships.submittedFormLabel', 'Hồ sơ đã nộp: ')}{' '}
              {applicationDetail.submittedFormUrl ? (
                <Link href={applicationDetail.submittedFormUrl} target="_blank" rel="noopener noreferrer" underline="hover">
                  {t('scholarships.openForm', 'Mở biểu mẫu')}
                </Link>
              ) : (
                '-'
              )}
            </Typography>

            <Divider />

            <Typography variant="subtitle2">{t('job.updateStatus', 'Cập nhật trạng thái')}</Typography>

            <TextField
              select
              label={t('scholarships.newStatus')}
              value={nextStatus}
              onChange={(event) => onNextStatusChange(event.target.value as HrApplicationActionStatus)}
              size="small"
              fullWidth
            >
              {applicationActionStatusOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {t('scholarships.status.' + option.value, option.label)}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label={t('scholarships.feedback')}
              value={statusFeedback}
              onChange={(event) => onStatusFeedbackChange(event.target.value)}
              multiline
              minRows={3}
              fullWidth
            />
          </Stack>
        )}
      </DialogContent>
      <Divider />
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} disabled={isSubmitting}>
          {t('common.close', 'Đóng')}
        </Button>
        <Button variant="contained" onClick={onSubmit} disabled={isSubmitting || isLoading || !applicationDetail}>
          {isSubmitting ? t('job.updatingStatus', 'Đang cập nhật...') : t('job.updateStatus', 'Cập nhật trạng thái')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ApplicationDetailDialog;
