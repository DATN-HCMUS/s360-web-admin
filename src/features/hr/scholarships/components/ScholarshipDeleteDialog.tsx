import { Button, Dialog, DialogActions, DialogContent, Divider, Typography } from '@mui/material';
import DialogHeader from 'shared/ui/components/DialogHeader';

interface ScholarshipDeleteDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isPending: boolean;
}

const ScholarshipDeleteDialog = ({ open, onClose, onConfirm, isPending }: ScholarshipDeleteDialogProps) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogHeader title="Xóa học bổng" onClose={onClose} tone="error" />
      <DialogContent sx={{ pt: 2.5 }}>
        <Typography>Bạn có chắc chắn muốn xóa học bổng này không? Hành động này không thể hoàn tác.</Typography>
      </DialogContent>
      <Divider />
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>Hủy</Button>
        <Button onClick={onConfirm} color="error" variant="contained" disabled={isPending}>
          {isPending ? 'Đang xóa...' : 'Xóa'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ScholarshipDeleteDialog;
