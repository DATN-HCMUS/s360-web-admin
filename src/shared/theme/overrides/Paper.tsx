// ==============================|| OVERRIDES - PAPER ||============================== //

export default function Paper(borderRadius) {
  const panelRadius = Math.max(10, Number(borderRadius) || 10);

  return {
    MuiPaper: {
      defaultProps: {
        elevation: 0
      },
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          transition: 'background-color 180ms ease, border-color 180ms ease'
        },
        outlined: {},
        rounded: {
          borderRadius: `${panelRadius}px`
        }
      }
    }
  };
}
