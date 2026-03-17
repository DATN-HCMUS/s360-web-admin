export default function Typography(fontFamily) {
  return {
    fontFamily,
    h6: {
      fontWeight: 600,
      fontSize: '1.125rem',
      lineHeight: 1.35
    },
    h5: {
      fontSize: '1.25rem',
      fontWeight: 600,
      lineHeight: 1.35
    },
    h4: {
      fontSize: '1.375rem',
      fontWeight: 600,
      lineHeight: 1.35
    },
    h3: {
      fontSize: '1.625rem',
      fontWeight: 700,
      lineHeight: 1.3
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 700,
      lineHeight: 1.25
    },
    h1: {
      fontSize: '2.5rem',
      fontWeight: 700,
      lineHeight: 1.2
    },
    subtitle1: {
      fontSize: '0.9375rem',
      lineHeight: 1.5,
      fontWeight: 500
    },
    subtitle2: {
      fontSize: '0.8125rem',
      lineHeight: 1.45,
      fontWeight: 500
    },
    caption: {
      fontSize: '0.75rem',
      lineHeight: 1.45,
      fontWeight: 500
    },
    body1: {
      fontSize: '1rem',
      fontWeight: 400,
      lineHeight: 1.6
    },
    body2: {
      letterSpacing: '0em',
      fontWeight: 400,
      fontSize: '0.875rem',
      lineHeight: 1.57
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
      fontSize: '0.875rem',
      letterSpacing: '0.01em',
      lineHeight: 1.25
    },
    commonAvatar: {
      cursor: 'pointer',
      borderRadius: '8px'
    },
    smallAvatar: {
      width: '22px',
      height: '22px',
      fontSize: '1rem'
    },
    mediumAvatar: {
      width: '34px',
      height: '34px',
      fontSize: '1.2rem'
    },
    largeAvatar: {
      width: '44px',
      height: '44px',
      fontSize: '1.5rem'
    }
  };
}

