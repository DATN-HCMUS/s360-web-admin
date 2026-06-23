// ==============================|| OVERRIDES - DIALOG ||============================== //

export default function Dialog(theme) {
  return {
    MuiDialog: {
      styleOverrides: {
        paper: {
          padding: 0,
          borderRadius: 18,
          border: '1px solid',
          borderColor: theme.vars.palette.divider,
          backgroundImage:
            theme.palette.mode === 'dark'
              ? 'linear-gradient(165deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0) 52%)'
              : 'linear-gradient(165deg, rgba(0,0,0,0.02) 0%, rgba(0,0,0,0) 52%)',
          overflow: 'hidden'
        },
        paperFullScreen: {
          borderRadius: 0,
          border: 'none'
        }
      }
    }
  };
}
