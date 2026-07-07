import { Alert, Button, Dialog, DialogActions, DialogContent, Divider, MenuItem, Stack, TextField, Typography } from '@mui/material';
import DialogHeader from 'shared/ui/components/DialogHeader';
import type { ActiveMember } from '../model/types';
import { formatRole } from '../model/teamHelpers';
import { useTranslation } from 'react-i18next';

interface DeactivateMemberDialogProps {
  target: ActiveMember | null;
  activeMembers: ActiveMember[];
  reason: string;
  reassignToMemberId: string;
  isPending: boolean;
  onReasonChange: (v: string) => void;
  onReassignChange: (v: string) => void;
  onClose: () => void;
  onConfirm: () => void;
}

export default function DeactivateMemberDialog({
  target,
  activeMembers,
  reason,
  reassignToMemberId,
  isPending,
  onReasonChange,
  onReassignChange,
  onClose,
  onConfirm
}: DeactivateMemberDialogProps) {
  const { t } = useTranslation();
  return (
    <Dialog open={Boolean(target)} onClose={onClose} fullWidth maxWidth="sm">
      <DialogHeader title={t('team.deactivateTitle')} subtitle={target?.email} onClose={onClose} tone="error" />
      <DialogContent sx={{ pt: 2.5 }}>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <Alert severity="warning" sx={{ borderRadius: 2 }}>
            {t('team.deactivateWarning', 'Nếu thành viên này đang sở hữu lịch phỏng vấn hoặc hồ sơ học bổng đang mở, bạn phải chọn người thay thế trước khi vô hiệu hóa.')}
          </Alert>

          <Typography variant="body2" color="text.secondary">
            {t('team.deactivateTargetLabel', 'Mục tiêu')}: <strong>{target?.email}</strong>
          </Typography>

          <TextField
            select
            label={t('fields.reassignTo')}
            value={reassignToMemberId}
            onChange={(e) => onReassignChange(e.target.value)}
            fullWidth
            helperText={t('team.deactivateHelper')}
          >
            <MenuItem value="">{t('team.deactivateNoReassign', 'Không chuyển')}</MenuItem>
            {activeMembers
              .filter((m) => m.status === 'active' && m.id !== target?.id)
              .map((m) => (
                <MenuItem key={m.id} value={m.id}>
                  {m.email} ({t('team.role.' + m.role, formatRole(m.role))})
                </MenuItem>
              ))}
          </TextField>

          <TextField
            label={t('fields.reasonOptional')}
            value={reason}
            onChange={(e) => onReasonChange(e.target.value)}
            fullWidth
            multiline
            minRows={2}
          />
        </Stack>
      </DialogContent>
      <Divider />
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} disabled={isPending}>
          Hủy
        </Button>
        <Button onClick={onConfirm} color="error" variant="contained" disabled={isPending}>
          {isPending ? 'Đang vô hiệu hóa...' : 'Xác nhận vô hiệu hóa'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
