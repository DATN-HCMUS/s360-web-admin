import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import type { AdminPost } from '../model/types';

interface DeclinePostDialogProps {
  post: AdminPost | null;
  open: boolean;
  isPending: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}

export default function DeclinePostDialog({ post, open, isPending, onClose, onConfirm }: DeclinePostDialogProps) {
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
      <DialogTitle>Decline Post</DialogTitle>
      <DialogContent>
        <Stack spacing={1.5} sx={{ pt: 0.5 }}>
          {post && (
            <Typography variant="body2" color="text.secondary">
              "{post.title}" by {post.author.fullName}
            </Typography>
          )}
          <TextField
            label="Decline reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            multiline
            minRows={3}
            fullWidth
            required
            helperText="Required. This reason will be visible to the post author."
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={isPending}>
          Cancel
        </Button>
        <Button variant="contained" color="error" onClick={handleConfirm} disabled={isPending || !reason.trim()}>
          {isPending ? 'Declining...' : 'Confirm Decline'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
