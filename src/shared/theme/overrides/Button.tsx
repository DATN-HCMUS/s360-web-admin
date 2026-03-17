// ==============================|| OVERRIDES - BUTTON ||============================== //

export default function Button(theme) {
  return {
    MuiButton: {
      styleOverrides: {
        root: {
          minHeight: '40px !important',
          borderRadius: 9999,
          padding: '10px 18px !important',
          fontSize: '0.875rem',
          fontWeight: 600,
          textTransform: 'none',
          transition: 'opacity 300ms ease',
          '&:hover': {
            opacity: 0.9
          },
          '&:active': {
            opacity: 0.8
          }
        },
        sizeSmall: {
          minHeight: '40px !important',
          padding: '10px 18px !important',
          fontSize: '0.875rem !important'
        },
        sizeLarge: {
          minHeight: '40px !important',
          padding: '10px 18px !important',
          fontSize: '0.875rem !important'
        },
        outlinedPrimary: {
          borderColor: theme.vars.palette.primary.main,
          color: theme.vars.palette.primary.main
        },
        textPrimary: {
          color: theme.vars.palette.primary.main
        }
      }
    }
  };
}

