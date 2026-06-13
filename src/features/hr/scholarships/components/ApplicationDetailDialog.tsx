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
          <DataEmptyState title={t('scholarships.applicationNotFound')} message="Không tìm thấy đơn ứng tuyển." sx={{ py: 2 }} />
        ) : (
          <Stack spacing={2} sx={{ pt: 0.5 }}>
            <Stack spacing={0.5}>
              <Typography variant="subtitle2">Ứng viên</Typography>
              <Typography variant="body2">{applicationDetail.studentFullName || 'Ứng viên chưa rõ'}</Typography>
              <Typography variant="body2" color="text.secondary">
                {applicationDetail.studentEmail || '-'}
              </Typography>
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center">
              <Typography variant="subtitle2">Trạng thái hiện tại:</Typography>
              <Chip
                label={getApplicationStatusLabel(applicationDetail.status)}
                color={getApplicationStatusColor(applicationDetail.status)}
                size="small"
              />
            </Stack>

            <Typography variant="body2">Thời điểm nộp: {formatDateTimeSafe(applicationDetail.submittedAt)}</Typography>
            <Typography variant="body2">Ngày quyết định: {formatDateTimeSafe(applicationDetail.decisionDate)}</Typography>
            <Typography variant="body2">Cập nhật lúc: {formatDateTimeSafe(applicationDetail.updatedAt)}</Typography>
            <Typography variant="body2">
              Số tiền trao: {applicationDetail.awardedAmount !== null ? applicationDetail.awardedAmount.toLocaleString() : '-'}
            </Typography>
            <Typography variant="body2">Ghi chú: {applicationDetail.note || '-'}</Typography>
            <Typography variant="body2">
              Hồ sơ đã nộp:{' '}
              {applicationDetail.submittedFormUrl ? (
                <Link href={applicationDetail.submittedFormUrl} target="_blank" rel="noopener noreferrer" underline="hover">
                  Mở biểu mẫu
                </Link>
              ) : (
                '-'
              )}
            </Typography>

            <Divider />

            <Typography variant="subtitle2">Cập nhật trạng thái</Typography>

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
                  {option.label}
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
          Đóng
        </Button>
        <Button variant="contained" onClick={onSubmit} disabled={isSubmitting || isLoading || !applicationDetail}>
          {isSubmitting ? 'Đang cập nhật...' : 'Cập nhật trạng thái'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ApplicationDetailDialog;
