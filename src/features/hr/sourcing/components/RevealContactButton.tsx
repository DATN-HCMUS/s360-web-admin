import { useState } from 'react';
import { Button, Stack, Typography, Tooltip, CircularProgress, IconButton, useTheme } from '@mui/material';
import { Phone as PhoneIcon, ContentCopy as CopyIcon, Check as CheckIcon } from '@mui/icons-material';
import { alpha } from '@mui/material/styles';
import { useRevealContact } from '../hooks/useSourcing';

interface RevealContactButtonProps {
  userId: string;
}

/** Inline replace: button → phone number + copy icon after reveal */
export const RevealContactButton = ({ userId }: RevealContactButtonProps) => {
  const theme = useTheme();
  const [phone, setPhone] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const { mutate, isPending } = useRevealContact();

  const handleReveal = () => {
    mutate(userId, {
      onSuccess: (result) => setPhone(result.phoneNumber)
    });
  };

  const handleCopy = () => {
    if (!phone) return;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(phone)
        .then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        })
        .catch(() => {
          /* clipboard unavailable in non-HTTPS — silent */
        });
    }
  };

  if (phone) {
    return (
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="center"
        spacing={0.5}
        sx={{ bgcolor: alpha(theme.palette.success.main, 0.07), borderRadius: 1.5, px: 1, py: 0.5, height: 30 }}
      >
        <PhoneIcon sx={{ fontSize: 14, color: theme.palette.success.main }} />
        <Typography variant="body2" fontWeight={600} color="#16a34a" fontSize="0.8rem">
          {phone}
        </Typography>
        <Tooltip title={copied ? 'Đã copy!' : 'Copy SĐT'}>
          <IconButton size="small" onClick={handleCopy} sx={{ p: 0.25 }}>
            {copied ? (
              <CheckIcon sx={{ fontSize: 14, color: theme.palette.success.main }} />
            ) : (
              <CopyIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
            )}
          </IconButton>
        </Tooltip>
      </Stack>
    );
  }

  return (
    <Button
      size="small"
      variant="outlined"
      fullWidth
      startIcon={isPending ? <CircularProgress size={12} /> : <PhoneIcon sx={{ fontSize: 14 }} />}
      onClick={handleReveal}
      disabled={isPending}
      sx={{ fontSize: '0.75rem', height: 30, px: 1.25, borderRadius: 1.5, textTransform: 'none' }}
    >
      {isPending ? 'Đang lấy...' : 'Liên hệ'}
    </Button>
  );
};
