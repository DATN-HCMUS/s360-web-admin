import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { AdminPost } from '../model/types';

interface DeclinePostDialogProps {
  post: AdminPost | null;
  open: boolean;
  isPending: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}

export default function DeclinePostDialog({ post, open, isPending, onClose, onConfirm }: DeclinePostDialogProps) {
  const { t } = useTranslation();
  const [reason, setReason] = useState('');

  const handleClose = () => {
    setReason('');
    onClose();
  };

  const handleConfirm = () => {
    if (!reason.trim()) return;
    onConfirm(reason.trim());
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle>{t('posts.declineDialog.title')}</DialogTitle>
      <DialogContent>
        <Stack spacing={1.5} sx={{ pt: 0.5 }}>
          {post && (
            <Typography variant="body2" color="text.secondary">
              "{post.title}" by {post.author.fullName}
            </Typography>
          )}
          <TextField
            label={t('posts.declineDialog.reasonLabel')}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            multiline
            minRows={3}
            fullWidth
            required
            helperText={t('posts.declineDialog.reasonHelper')}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={isPending}>
          {t('posts.declineDialog.cancel')}
        </Button>
        <Button variant="contained" color="error" onClick={handleConfirm} disabled={isPending || !reason.trim()}>
          {isPending ? t('posts.declineDialog.confirming') : t('posts.declineDialog.confirm')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
