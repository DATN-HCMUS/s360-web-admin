import { Button, Divider, Dialog, DialogActions, DialogContent, TextField } from '@mui/material';
import DialogHeader from 'shared/ui/components/DialogHeader';
import type { ReasonDialog } from '../hooks/useCompanyReview';
import { useTranslation } from 'react-i18next';

interface CompanyReasonDialogProps {
  dialog: ReasonDialog | null;
  reasonInput: string;
  isActionPending: boolean;
  onReasonChange: (value: string) => void;
  onClose: () => void;
  onConfirm: () => void;
}

export default function CompanyReasonDialog({
  dialog,
  reasonInput,
  isActionPending,
  onReasonChange,
  onClose,
  onConfirm
}: CompanyReasonDialogProps) {
  const { t } = useTranslation();
  const isProfileUpdate = dialog?.company.reviewContext?.type === 'profile_update_after_approved';

  const title = !dialog
    ? t('admin.companies.reasonDialogDefaultTitle', 'Hành động duyệt')
    : dialog.action === 'reject'
      ? isProfileUpdate
        ? t('admin.companies.reasonDialogTitleRejectUpdate', 'Từ chối cập nhật hồ sơ')
        : t('admin.companies.reasonDialogTitleReject', 'Từ chối công ty')
      : isProfileUpdate
        ? t('admin.companies.reasonDialogTitleEdit', 'Yêu cầu chỉnh sửa')
        : t('admin.companies.reasonDialogTitleResubmit', 'Yêu cầu nộp lại');

  return (
    <Dialog open={Boolean(dialog)} onClose={onClose} fullWidth maxWidth="sm">
      <DialogHeader
        title={title}
        subtitle={dialog?.company.name}
        onClose={onClose}
        tone={dialog?.action === 'reject' ? 'error' : 'warning'}
      />
      <DialogContent sx={{ pt: 2.5 }}>
        <TextField
          label={t('common.reason', 'Lý do')}
          value={reasonInput}
          onChange={(e) => onReasonChange(e.target.value)}
          multiline
          minRows={3}
          required
          fullWidth
          helperText={t('admin.companies.reasonHelper')}
          autoFocus
        />
      </DialogContent>
      <Divider />
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>{t('admin.companies.reasonCancel', 'Hủy')}</Button>
        <Button
          variant="contained"
          color={dialog?.action === 'reject' ? 'error' : 'primary'}
          onClick={onConfirm}
          disabled={isActionPending}
        >
          {t('admin.companies.reasonConfirm', 'Xác nhận')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
