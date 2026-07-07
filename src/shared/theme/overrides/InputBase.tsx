// ==============================|| OVERRIDES - INPUT BASE ||============================== //

export default function InputBase(theme) {
  return {
    MuiInputBase: {
      styleOverrides: {
        root: {
          lineHeight: 1.35
        },
        input: {
          color: theme.vars.palette.text.primary,
          fontSize: '0.9375rem',
          '&::placeholder': {
            color: theme.vars.palette.text.secondary,
            fontSize: '0.875rem',
            opacity: 0.9
          }
        }
      }
    }
  };
}
