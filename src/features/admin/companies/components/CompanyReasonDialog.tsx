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
    ? 'Hành động duyệt'
    : dialog.action === 'reject'
      ? isProfileUpdate
        ? 'Từ chối cập nhật hồ sơ'
        : 'Từ chối công ty'
      : isProfileUpdate
        ? 'Yêu cầu chỉnh sửa cập nhật hồ sơ'
        : 'Yêu cầu nộp lại';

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
          label={t('common.reason')}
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
        <Button onClick={onClose}>Hủy</Button>
        <Button
          variant="contained"
          color={dialog?.action === 'reject' ? 'error' : 'primary'}
          onClick={onConfirm}
          disabled={isActionPending}
        >
          Xác nhận
        </Button>
      </DialogActions>
    </Dialog>
  );
}
