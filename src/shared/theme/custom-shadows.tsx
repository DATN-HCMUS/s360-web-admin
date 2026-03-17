// ==============================|| DEFAULT THEME - CUSTOM SHADOWS ||============================== //

function createCustomShadow() {
  const none = 'none';

  return {
    z1: none,
    z8: none,
    z12: none,
    z16: none,
    z20: none,
    z24: none,

    primary: none,
    secondary: none,
    orange: none,
    success: none,
    warning: none,
    error: none
  };
}

export default function CustomShadows(palette, mode) {
  return createCustomShadow();
}

