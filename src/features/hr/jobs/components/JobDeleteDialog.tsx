import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';
import { useTranslation } from 'shared/hooks';

interface JobDeleteDialogProps {
  open: boolean;
  jobTitle?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function JobDeleteDialog({ open, jobTitle, onCancel, onConfirm }: JobDeleteDialogProps) {
  const { t } = useTranslation();
  return (
    <Dialog open={open} onClose={onCancel} PaperProps={{ sx: { borderRadius: 3, minWidth: 400 } }}>
      <DialogTitle sx={{ fontWeight: 700 }}>{t('job.confirmDelete')}</DialogTitle>
      <DialogContent>
        <DialogContentText>
          {t('job.confirmDeleteMessage')} <strong>{jobTitle}</strong>
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onCancel} sx={{ textTransform: 'none', borderRadius: 2 }}>
          {t('job.cancel')}
        </Button>
        <Button onClick={onConfirm} variant="contained" color="error" sx={{ textTransform: 'none', borderRadius: 2 }}>
          {t('job.delete')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

