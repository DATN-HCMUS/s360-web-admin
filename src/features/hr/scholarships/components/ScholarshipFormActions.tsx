import { Button, CircularProgress, Stack } from '@mui/material';
import { Save } from '@mui/icons-material';

interface ScholarshipFormActionsProps {
  onCancel: () => void;
  isPending: boolean;
  submitLabel?: string;
  pendingLabel?: string;
}

export default function ScholarshipFormActions({
  onCancel,
  isPending,
  submitLabel = 'Save',
  pendingLabel = 'Saving...'
}: ScholarshipFormActionsProps) {
  return (
    <Stack direction="row" spacing={2} sx={{ mt: 4, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
      <Button variant="outlined" onClick={onCancel} disabled={isPending}>
        Cancel
      </Button>
      <Button type="submit" variant="contained" startIcon={isPending ? <CircularProgress size={20} /> : <Save />} disabled={isPending}>
        {isPending ? pendingLabel : submitLabel}
      </Button>
    </Stack>
  );
}

