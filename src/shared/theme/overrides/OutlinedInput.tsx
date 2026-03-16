// ==============================|| OVERRIDES - OUTLINED INPUT ||============================== //

export default function OutlinedInput(theme, borderRadius, outlinedFilled) {
  const isDark = theme.palette.mode === 'dark';

  return {
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          background: outlinedFilled
            ? isDark
              ? 'rgba(255,255,255,0.04)'
              : theme.vars.palette.background.paper
            : 'transparent',
          borderRadius: `${borderRadius}px`,
          minHeight: 40,

          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: theme.vars.palette.divider,
            borderWidth: 1
          },

          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: isDark ? 'rgba(255,255,255,0.28)' : theme.vars.palette.text.secondary
          },

          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: theme.vars.palette.primary.main,
            borderWidth: 2
          },

          '&.MuiInputBase-multiline': {
            padding: 1
          }
        },
        input: {
          fontSize: '0.9375rem',
          fontWeight: 400,
          color: theme.vars.palette.text.primary,
          background: outlinedFilled
            ? isDark
              ? 'rgba(255,255,255,0.04)'
              : theme.vars.palette.background.paper
            : 'transparent',
          padding: '10px 14px',
          borderRadius: `${borderRadius}px`,
          '&::placeholder': {
            color: theme.vars.palette.text.secondary,
            opacity: 1
          },

          '&.MuiInputBase-inputSizeSmall': {
            padding: '7px 12px',

            '&.MuiInputBase-inputAdornedStart': {
              paddingLeft: 0
            }
          }
        },
        inputAdornedStart: {
          paddingLeft: 4
        },
        notchedOutline: {
          borderRadius: `${borderRadius}px`
        }
      }
    }
  };
}

