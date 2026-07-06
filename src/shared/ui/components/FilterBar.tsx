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
          borderColor: 'divider',
          bgcolor: 'background.paper',
          boxShadow: 'var(--shadow-sm)',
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
