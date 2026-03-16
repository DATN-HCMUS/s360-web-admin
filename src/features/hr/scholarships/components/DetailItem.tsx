import type { ReactNode } from 'react';
import { Stack, Typography } from '@mui/material';

interface DetailItemProps {
  label: string;
  value: string | number | ReactNode;
}

const DetailItem = ({ label, value }: DetailItemProps) => (
  <Stack sx={{ mb: 2 }}>
    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
      {label}
    </Typography>
    <Typography variant="body2" sx={{ mt: 0.5 }}>
      {value}
    </Typography>
  </Stack>
);

export default DetailItem;

