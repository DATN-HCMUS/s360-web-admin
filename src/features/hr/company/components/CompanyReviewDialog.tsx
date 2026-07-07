import { Button, Dialog, DialogActions, DialogContent, DialogContentText, Divider } from '@mui/material';
import DialogHeader from 'shared/ui/components/DialogHeader';
import { useTranslation } from 'shared/hooks';

interface CompanyReviewDialogProps {
  type: 'submit' | 'withdraw' | null;
  normalizedVerificationStatus: string;
  isSubmitting: boolean;
  isWithdrawing: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function CompanyReviewDialog({
  type,
  normalizedVerificationStatus,
  isSubmitting,
  isWithdrawing,
  onClose,
  onConfirm
}: CompanyReviewDialogProps) {
  const { t } = useTranslation();

  const title =
    type === 'withdraw'
      ? t('onboarding.withdrawTitle', 'Rút yêu cầu duyệt hiện tại?')
      : normalizedVerificationStatus === 'requires_resubmission'
        ? t('onboarding.resubmitTitle', 'Gửi lại hồ sơ công ty?')
        : t('onboarding.submitTitle', 'Gửi hồ sơ công ty để duyệt?');

  const confirmLabel =
    type === 'withdraw'
      ? t('onboarding.withdraw', 'Rút yêu cầu duyệt')
      : normalizedVerificationStatus === 'requires_resubmission'
        ? t('onboarding.resubmit', 'Gửi lại để duyệt')
        : t('onboarding.submit', 'Gửi duyệt');

  return (
    <Dialog open={Boolean(type)} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogHeader title={title} onClose={onClose} tone={type === 'withdraw' ? 'warning' : 'default'} />
      <DialogContent sx={{ pt: 2.5 }}>
        <DialogContentText>
          {type === 'withdraw'
            ? t(
                'onboarding.withdrawConfirm',
                'Công ty sẽ quay về trạng thái nháp để bạn chỉnh sửa thông tin. Bạn có thể gửi duyệt lại bất kỳ lúc nào.'
              )
            : t(
                'onboarding.submitConfirm',
                'Sau khi gửi duyệt, các trường hồ sơ sẽ bị khóa trong thời gian xét duyệt. Bạn có thể rút yêu cầu nếu cần cập nhật.'
              )}
        </DialogContentText>
      </DialogContent>
      <Divider />
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>{t('common.cancel')}</Button>
        <Button
          variant="contained"
          color={type === 'withdraw' ? 'warning' : 'primary'}
          disabled={isSubmitting || isWithdrawing}
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
