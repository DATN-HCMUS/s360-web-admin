import type { ReactNode } from 'react';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export interface SummaryMetricItem {
  label: ReactNode;
  value: ReactNode;
  helper: ReactNode;
}

export default function SummaryMetricCard({ label, value, helper }: SummaryMetricItem) {
  return (
    <Card variant="outlined" sx={{ p: 2, borderRadius: 3, height: '100%' }}>
      <Stack spacing={0.5}>
        <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: 0.6 }}>
          {label}
        </Typography>
        <Typography variant="h4" fontWeight={700}>
          {value}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {helper}
        </Typography>
      </Stack>
    </Card>
  );
}
