import { useState } from 'react';
import { Button, Stack, Typography, Tooltip, IconButton, useTheme } from '@mui/material';
import { Phone as PhoneIcon, ContentCopy as CopyIcon, Check as CheckIcon } from '@mui/icons-material';
import { alpha } from '@mui/material/styles';

interface RevealablePhoneProps {
  phone: string;
}

/** Phone hidden behind a click, matching hr/sourcing RevealContactButton UX.
 *  Data is already loaded, so reveal is purely local state. */
export function RevealablePhone({ phone }: RevealablePhoneProps) {
  const theme = useTheme();
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!navigator.clipboard?.writeText) return;
    navigator.clipboard
      .writeText(phone)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {
        /* clipboard unavailable on non-HTTPS — silent */
      });
  };

  if (!revealed) {
    return (
      <Button
        size="small"
        variant="outlined"
        startIcon={<PhoneIcon sx={{ fontSize: 14 }} />}
        onClick={() => setRevealed(true)}
        sx={{ fontSize: '0.75rem', height: 28, px: 1.25, borderRadius: 1.5, alignSelf: 'flex-start' }}
      >
        Hiện số điện thoại
      </Button>
    );
  }

  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={0.5}
      sx={{ bgcolor: alpha(theme.palette.success.main, 0.07), borderRadius: 1.5, px: 1, py: 0.5, alignSelf: 'flex-start' }}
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
