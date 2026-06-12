/**
 * ConfirmDialog — shared destructive-action confirmation modal.
 *
 * Replaces all inline "are you sure?" dialogs scattered across the codebase.
 *
 * Usage:
 *   <ConfirmDialog
 *     open={deleteOpen}
 *     title={t("confirm.deleteJob")}
 *     description={<>Thao tác này sẽ xóa <strong>{job.title}</strong> vĩnh viễn.</>}
 *     confirmLabel={t("job.delete")}
 *     onConfirm={handleDelete}
 *     onClose={() => setDeleteOpen(false)}
 *     loading={deleteJobMutation.isPending}
 *   />
 */
import { type ReactNode } from 'react';
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack
} from '@mui/material';
import { WarningAmber } from '@mui/icons-material';
import { alpha } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';

export type ConfirmDialogVariant = 'danger' | 'warning' | 'info';

export interface ConfirmDialogProps {
  open: boolean;
  /** Dialog heading */
  title: string;
  /** Body copy — accepts string or JSX */
  description?: ReactNode;
  /** Label for the confirm button (defaults to translated "Confirm") */
  confirmLabel?: string;
  /** Label for the cancel button (defaults to translated "Cancel") */
  cancelLabel?: string;
  /** Visual variant driving confirm button color */
  variant?: ConfirmDialogVariant;
  /** Show loading spinner on confirm button and disable interactions */
  loading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

const variantColor: Record<ConfirmDialogVariant, 'error' | 'warning' | 'primary'> = {
  danger: 'error',
  warning: 'warning',
  info: 'primary'
};

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  variant = 'danger',
  loading = false,
  onConfirm,
  onClose
}: ConfirmDialogProps) {
  const { t } = useTranslation();
  const resolvedConfirmLabel = confirmLabel ?? t('common.confirm');
  const resolvedCancelLabel = cancelLabel ?? t('common.cancel');
  const color = variantColor[variant];

  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{ sx: { borderRadius: 3.5, p: 0.5 } }}
    >
      {/* Icon band */}
      <Stack
        alignItems="center"
        justifyContent="center"
        sx={(theme) => ({
          pt: 3,
          pb: 1,
          px: 3,
          bgcolor: alpha(theme.palette[color].main, 0.08),
          borderRadius: '3px 3px 0 0'
        })}
      >
        <Stack
          alignItems="center"
          justifyContent="center"
          sx={(theme) => ({
            width: 52,
            height: 52,
            borderRadius: '50%',
            bgcolor: alpha(theme.palette[color].main, 0.15),
            color: `${color}.main`
          })}
        >
          <WarningAmber sx={{ fontSize: '1.75rem' }} />
        </Stack>
      </Stack>

      <DialogTitle
        sx={{
          fontWeight: 800,
          textAlign: 'center',
          pt: 2,
          pb: 0.5,
          fontSize: '1.05rem',
          letterSpacing: '-0.01em'
        }}
      >
        {title}
      </DialogTitle>

      {description ? (
        <DialogContent sx={{ pt: 1, pb: 1, textAlign: 'center' }}>
          <DialogContentText component="div" sx={{ lineHeight: 1.6 }}>
            {description}
          </DialogContentText>
        </DialogContent>
      ) : null}

      <DialogActions sx={{ px: 3, pb: 3, pt: 2, gap: 1, justifyContent: 'center' }}>
        <Button
          onClick={onClose}
          disabled={loading}
          variant="outlined"
          sx={{ flex: 1, borderRadius: 2.5, fontWeight: 600 }}
        >
          {resolvedCancelLabel}
        </Button>
        <Button
          onClick={onConfirm}
          disabled={loading}
          variant="contained"
          color={color}
          startIcon={loading ? <CircularProgress size={14} color="inherit" /> : undefined}
          sx={{ flex: 1, borderRadius: 2.5, fontWeight: 700 }}
        >
          {resolvedConfirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}