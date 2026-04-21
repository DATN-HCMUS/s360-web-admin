import { Box, Paper, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import type { ReactNode } from 'react';

interface JobStatCardProps {
  icon: ReactNode;
  label: string;
  value: string | number;
  color: string;
}

export default function JobStatCard({ icon, label, value, color }: JobStatCardProps) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 1.75,
        borderRadius: 2.5,
        border: '1px solid',
        borderColor: 'divider',
        flex: 1,
        minWidth: 140,
        textAlign: 'center'
      }}
    >
      <Box
        sx={{
          width: 36,
          height: 36,
          borderRadius: 2,
          bgcolor: alpha(color, 0.1),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mx: 'auto',
          mb: 1,
          color
        }}
      >
        {icon}
      </Box>
      <Typography variant="h6" fontWeight={800} color={color} sx={{ lineHeight: 1.15 }}>
        {value}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25 }}>
        {label}
      </Typography>
    </Paper>
  );
}
