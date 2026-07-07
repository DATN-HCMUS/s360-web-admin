// ==============================|| OVERRIDES - CARD HEADER ||============================== //

export default function CardHeader(theme) {
  return {
    MuiCardHeader: {
      styleOverrides: {
        root: {
          color: theme.vars.palette.text.primary,
          padding: '18px 20px 14px'
        },
        title: {
          fontSize: '1.0625rem',
          fontWeight: 700,
          lineHeight: 1.35
        },
        subheader: {
          marginTop: 4,
          color: theme.vars.palette.text.secondary
        }
      }
    }
  };
}
