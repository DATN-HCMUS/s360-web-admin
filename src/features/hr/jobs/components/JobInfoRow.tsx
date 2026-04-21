import { Box, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';

interface JobInfoRowProps {
  icon: ReactNode;
  label: string;
  value: ReactNode;
}

export default function JobInfoRow({ icon, label, value }: JobInfoRowProps) {
  return (
    <Stack direction="row" spacing={1.5} alignItems="flex-start">
      <Box sx={{ color: 'text.secondary', mt: 0.1, flexShrink: 0 }}>{icon}</Box>
      <Box>
        <Typography variant="caption" color="text.secondary" display="block">
          {label}
        </Typography>
        <Typography component="div" variant="body2" fontWeight={500} sx={{ wordBreak: 'break-word' }}>
          {value}
        </Typography>
      </Box>
    </Stack>
  );
}
