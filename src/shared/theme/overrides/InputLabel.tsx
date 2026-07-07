// ==============================|| OVERRIDES - INPUT LABEL ||============================== //

export default function InputLabel() {
  return {
    MuiInputLabel: {
      styleOverrides: {
        outlined: {
          // Outlined inputs are customized to 40px height, so the default
          // medium label transform (y=16px) looks too low.
          transform: 'translate(14px, 10px) scale(1)',
          '&.MuiInputLabel-sizeSmall': {
            transform: 'translate(14px, 9px) scale(1)'
          },
          '&.MuiInputLabel-shrink': {
            transform: 'translate(14px, -9px) scale(0.75)'
          }
        }
      }
    }
  };
}
