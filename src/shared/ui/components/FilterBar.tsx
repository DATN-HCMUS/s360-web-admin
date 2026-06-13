import type { ReactNode } from 'react';
import Paper, { type PaperProps } from '@mui/material/Paper';
import { alpha } from '@mui/material/styles';

interface FilterBarProps extends PaperProps {
  children: ReactNode;
  sticky?: boolean;
  topOffset?: number | string;
}

export default function FilterBar({ children, sticky = false, topOffset = 12, sx, ...rest }: FilterBarProps) {
  return (
    <Paper
      variant="outlined"
      sx={[
        (theme) => ({
          p: 1.5,
          borderRadius: 3,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 1.25,
          alignItems: 'center',
          borderColor: alpha(theme.palette.divider, 0.95),
          bgcolor: alpha(theme.palette.background.paper, theme.palette.mode === 'dark' ? 0.88 : 0.96),
          boxShadow: 'var(--shadow-sm)',
          backdropFilter: 'blur(10px) saturate(140%)',
          WebkitBackdropFilter: 'blur(10px) saturate(140%)',
          ...(sticky
            ? {
                position: 'sticky',
                top: topOffset,
                zIndex: 10
              }
            : {})
        }),
        ...(Array.isArray(sx) ? sx : [sx])
      ]}
      {...rest}
    >
      {children}
    </Paper>
  );
}
