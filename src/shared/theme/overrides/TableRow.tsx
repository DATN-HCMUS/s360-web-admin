import type { Theme } from '@mui/material/styles';

// ==============================|| OVERRIDES - TABLE ROW ||============================== //

export default function TableRow(theme: Theme) {
  return {
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&:last-of-type td, &:last-of-type th': {
            borderBottom: 0
          },
          '&.MuiTableRow-head': {
            background: theme.vars.palette.action.hover
          },
          '&:hover:not(.MuiTableRow-head)': {
            background: theme.vars.palette.action.hover
          }
        }
      }
    }
  };
}

