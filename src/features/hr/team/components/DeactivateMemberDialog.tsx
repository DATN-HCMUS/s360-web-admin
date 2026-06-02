import { Alert, Button, Dialog, DialogActions, DialogContent, Divider, MenuItem, Stack, TextField, Typography } from '@mui/material';
import DialogHeader from 'shared/ui/components/DialogHeader';
import type { ActiveMember } from '../model/types';
import { formatRole } from '../model/teamHelpers';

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
  return (
    <Dialog open={Boolean(target)} onClose={onClose} fullWidth maxWidth="sm">
      <DialogHeader title="Vô hiệu hóa thành viên" subtitle={target?.email} onClose={onClose} tone="error" />
      <DialogContent sx={{ pt: 2.5 }}>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <Alert severity="warning" sx={{ borderRadius: 2 }}>
            Nếu thành viên này đang sở hữu lịch phỏng vấn hoặc hồ sơ học bổng đang mở, bạn phải chọn người thay thế
            trước khi vô hiệu hóa.
          </Alert>

          <Typography variant="body2" color="text.secondary">
            Mục tiêu: <strong>{target?.email}</strong>
          </Typography>

          <TextField
            select
            label="Chuyển bản ghi đang mở cho"
            value={reassignToMemberId}
            onChange={(e) => onReassignChange(e.target.value)}
            fullWidth
            helperText="Tùy chọn nếu thành viên này không sở hữu bản ghi đang mở"
          >
            <MenuItem value="">Không chuyển</MenuItem>
            {activeMembers
              .filter((m) => m.status === 'active' && m.id !== target?.id)
              .map((m) => (
                <MenuItem key={m.id} value={m.id}>
                  {m.email} ({formatRole(m.role)})
                </MenuItem>
              ))}
          </TextField>

          <TextField
            label="Lý do (tùy chọn)"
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
