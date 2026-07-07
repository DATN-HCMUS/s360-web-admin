import type { Theme } from '@mui/material/styles';

// ==============================|| OVERRIDES - TABLE CELL ||============================== //

export default function TableCell(theme: Theme) {
  return {
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderColor: theme.vars.palette.divider,
          padding: '12px 14px',

          '&.MuiTableCell-head': {
            fontSize: '0.875rem',
            color: theme.vars.palette.text.primary,
            fontWeight: 600,
            letterSpacing: '0.01em'
          },

          '&.MuiTableCell-body': {
            fontSize: '0.875rem'
          }
        }
      }
    }
  };
}
