/* eslint-disable @typescript-eslint/no-explicit-any */
export default function Badge(theme: any) {
  return {
    MuiBadge: {
      styleOverrides: {
        root: {
          // Ensure badge uses CSS variable tokens consistently in both modes
          '& .MuiBadge-badge': {
            fontWeight: 600,
            fontSize: '0.7rem',
            height: 18,
            minWidth: 18,
            padding: '0 4px',
            lineHeight: 1,
            // Use theme.vars.palette so CSS variables work across light/dark schemes
            color: 'var(--palette-common-white, #fff)',
            // The background color is already handled by MUI's color prop via
            // theme.vars.palette[color].main — this override ensures it falls back
            // correctly when the CSS variable chain isn't fully resolved
            '&.MuiBadge-colorPrimary': {
              backgroundColor: theme.vars.palette.primary.main,
              color: theme.vars.palette.primary.contrastText ?? '#fff'
            },
            '&.MuiBadge-colorSecondary': {
              backgroundColor: theme.vars.palette.secondary.main,
              color: theme.vars.palette.secondary.contrastText ?? '#fff'
            },
            '&.MuiBadge-colorError': {
              backgroundColor: theme.vars.palette.error.main,
              color: theme.vars.palette.error.contrastText ?? '#fff'
            },
            '&.MuiBadge-colorWarning': {
              backgroundColor: theme.vars.palette.warning.main,
              color: theme.vars.palette.warning.contrastText ?? '#fff'
            },
            '&.MuiBadge-colorSuccess': {
              backgroundColor: theme.vars.palette.success.main,
              color: theme.vars.palette.success.contrastText ?? '#fff'
            }
          }
        }
      }
    }
  };
}
