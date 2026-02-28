// ── PROSE ─────────────────────────────────────────────────────────────────────
// Warm stillness. Editorial serif typography, parchment backgrounds,
// book-like visual rhythm. No interactive lift, only subtle warmth feedback.
//
// Switch with: setField('stylePreset', 'prose')
// ─────────────────────────────────────────────────────────────────────────────

export const prosePreset = {
  shape: { borderRadius: 6 },

  typography: {
    fontFamily: `'Georgia', 'Times New Roman', serif`,
    h1: { fontWeight: 700, letterSpacing: '-0.02em' },
    h2: { fontWeight: 600, letterSpacing: '-0.01em' },
    h3: { fontWeight: 600 },
    body1: { lineHeight: 1.75, letterSpacing: '0.01em' },
    body2: { lineHeight: 1.7 },
    button: { fontFamily: `'Roboto', sans-serif`, textTransform: 'none' as const },
  },

  colorSchemes: {
    light: {
      palette: {
        primary: { main: '#8b6847', light: '#c49a6c', dark: '#6b4f35', 200: '#d4b594', 800: '#3d2914', contrastText: '#fefcf8' },
        background: { default: '#f7f4ef', paper: '#fefcf8' },
        text: { primary: '#32292a', secondary: '#6b5b5c' },
        divider: '#e2dbd2',
      },
    },
    // Prose dark: warm stone/charcoal — same editorial feel after sundown.
    dark: {
      palette: {
        primary: { main: '#c49a6c', light: '#d4b594', dark: '#8b6847', 200: '#d4b594', 800: '#3d2914', contrastText: '#1c1917' },
        background: { default: '#1c1917', paper: '#292524' },
        text: { primary: '#fafaf9', secondary: '#a8a29e' },
        divider: '#44403c',
      },
    },
  },

  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: '6px',
          boxShadow: '0 1px 4px -1px rgba(50,41,42,0.08)',
          border: '1px solid #e2dbd2',
          backgroundImage: 'none',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: '4px',
          textTransform: 'none' as const,
          fontFamily: `'Roboto', sans-serif`,
          transition: 'all 500ms cubic-bezier(0.45,0,0.15,1)',
          '&:active': { transform: 'scale(0.98)' },
        },
        contained: {
          background: '#8b6847',
          boxShadow: '0 1px 3px rgba(50,41,42,0.15)',
          '&:hover': { background: '#6b4f35', boxShadow: '0 4px 16px -2px rgba(139,104,71,0.15)' },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          background: '#f7f4ef',
          borderBottom: '1px solid #e2dbd2',
          boxShadow: 'none',
          color: '#32292a',
          // Dark mode: warm stone/charcoal header
          '[data-color-scheme="dark"] &': {
            background: '#292524',
            borderBottom: '1px solid #44403c',
            color: '#fafaf9',
          },
        },
      },
    },
    MuiCssBaseline: {
      styleOverrides: {
        // backgroundColor is driven by palette.background.default → CSS var.
        body: {},
      },
    },
  },
};
