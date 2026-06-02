// ==============================|| OVERRIDES - OUTLINED INPUT ||============================== //

export default function OutlinedInput(theme, borderRadius, outlinedFilled) {
  const isDark = theme.palette.mode === 'dark';
  const fieldRadius = Math.max(10, Number(borderRadius) || 10);

  return {
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          background: outlinedFilled ? (isDark ? 'rgba(255,255,255,0.04)' : theme.vars.palette.background.paper) : 'transparent',
          borderRadius: `${fieldRadius}px`,
          minHeight: 44,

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
            minHeight: 0,
            padding: 1.25
          }
        },
        input: {
          fontSize: '0.9375rem',
          lineHeight: 1.4,
          fontWeight: 400,
          color: theme.vars.palette.text.primary,
          background: outlinedFilled ? (isDark ? 'rgba(255,255,255,0.04)' : theme.vars.palette.background.paper) : 'transparent',
          padding: '11px 14px',
          borderRadius: `${fieldRadius}px`,
          '&::placeholder': {
            color: theme.vars.palette.text.secondary,
            opacity: 1
          },

          '&.MuiInputBase-inputSizeSmall': {
            padding: '8px 12px',

            '&.MuiInputBase-inputAdornedStart': {
              paddingLeft: 0
            }
          }
        },
        inputAdornedStart: {
          paddingLeft: 4
        },
        notchedOutline: {
          borderRadius: `${fieldRadius}px`
        }
      }
    }
  };
}
