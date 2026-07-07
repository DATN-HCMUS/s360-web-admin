// ==============================|| OVERRIDES - BUTTON ||============================== //

export default function Button(theme) {
  const isDark = theme.palette.mode === 'dark';

  return {
    MuiButton: {
      defaultProps: {
        disableElevation: true
      },
      styleOverrides: {
        root: {
          minHeight: 40,
          borderRadius: 10,
          padding: '9px 16px',
          fontSize: '0.875rem',
          fontWeight: 700,
          letterSpacing: '0.01em',
          textTransform: 'none',
          transition:
            'background-color var(--speed) var(--ease), border-color var(--speed) var(--ease), color var(--speed) var(--ease), transform 120ms ease',
          '&.Mui-disabled': {
            opacity: 0.5
          },
          '&:hover': {
            transform: 'translateY(-1px)'
          },
          '&:active': {
            transform: 'translateY(0)'
          }
        },
        sizeSmall: {
          minHeight: 34,
          padding: '6px 12px',
          fontSize: '0.8125rem'
        },
        sizeLarge: {
          minHeight: 44,
          padding: '11px 20px',
          fontSize: '0.9375rem'
        },
        contained: {},
        containedPrimary: {
          '&:hover': {
            backgroundColor: theme.vars.palette.primary.dark
          }
        },
        outlined: {
          borderWidth: 1
        },
        outlinedPrimary: {
          borderColor: theme.vars.palette.primary.main,
          color: theme.vars.palette.primary.main,
          '&:hover': {
            borderColor: theme.vars.palette.primary.dark,
            backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.03)'
          }
        },
        textPrimary: {
          color: theme.vars.palette.primary.main
        },
        text: {
          paddingInline: 10
        }
      }
    }
  };
}
