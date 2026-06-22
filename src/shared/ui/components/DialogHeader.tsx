import type { ReactNode } from 'react';
import { Box, DialogTitle, Divider, IconButton, Stack, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { alpha } from '@mui/material/styles';

type DialogHeaderTone = 'default' | 'error' | 'warning' | 'success' | 'info';

interface DialogHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  onClose?: () => void;
  tone?: DialogHeaderTone;
}

const TONE_COLORS: Record<DialogHeaderTone, string> = {
  default: 'primary.main',
  error: 'error.main',
  warning: 'warning.main',
  success: 'success.main',
  info: 'info.main'
};

export default function DialogHeader({ title, subtitle, onClose, tone = 'default' }: DialogHeaderProps) {
  return (
    <>
      <DialogTitle
        component="div"
        sx={(theme) => ({
          px: 3,
          pt: 2.5,
          pb: 1.75,
          backgroundImage: `linear-gradient(135deg, ${alpha(
            tone === 'error'
              ? theme.palette.error.main
              : tone === 'warning'
                ? theme.palette.warning.main
                : tone === 'success'
                  ? theme.palette.success.main
                  : tone === 'info'
                    ? theme.palette.info.main
                    : theme.palette.primary.main,
            theme.palette.mode === 'dark' ? 0.12 : 0.06
          )} 0%, transparent 65%)`
        })}
      >
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1.5}>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h6" fontWeight={700} sx={{ letterSpacing: '-0.01em', color: TONE_COLORS[tone] }}>
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
                {subtitle}
              </Typography>
            )}
          </Box>

          {onClose && (
            <IconButton
              size="small"
              onClick={onClose}
              sx={{
                mt: -0.25,
                color: 'text.secondary',
                '&:hover': { bgcolor: 'action.hover' }
              }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          )}
        </Stack>
      </DialogTitle>
      <Divider />
    </>
  );
}
