// ── NEOBRUTALISM ──────────────────────────────────────────────────────────────
// Harsh, mechanical, raw. Hard black shadows, 0 radius, thick borders.
// Everything looks assembled from construction paper.
//
// Switch with: setField('stylePreset', 'neo')
// ─────────────────────────────────────────────────────────────────────────────

const hardEdge = {
  borderRadius: '0px',
  border: '2px solid #000',
  boxShadow: '6px 6px 0px 0px #000',
  backgroundImage: 'none',
  // Dark mode: flip black strokes to lime so they stay visible on #0a0a0a canvas
  '[data-color-scheme="dark"] &': {
    border: '2px solid #a3e635',
    boxShadow: '6px 6px 0px 0px #a3e635',
  },
};

export const neoPreset = {
  // ─ Palette: lime-on-white brutalist colorway ─
  colorSchemes: {
    light: {
      palette: {
        primary: { main: '#a3e635', light: '#d9f99d', dark: '#65a30d', 200: '#bef264', 800: '#3f6212', contrastText: '#000000' },
        // Neo secondary is near-black brutalism: dark cards on cream background, lime accent text
        secondary: { light: '#737373', main: '#404040', dark: '#171717', 200: '#d4d4d4', 800: '#0a0a0a', contrastText: '#a3e635' },
        background: { default: '#fdfcf0', paper: '#ffffff' },
        text: { primary: '#000000', secondary: '#333333' },
        divider: '#000000',
      },
    },
    // Neo dark: pure-black canvas with lime accent — brutalist night mode.
    dark: {
      palette: {
        primary:    { main: '#a3e635', light: '#d9f99d', dark: '#65a30d', 200: '#bef264', 800: '#3f6212', contrastText: '#000000' },
        secondary:  { light: '#404040', main: '#171717', dark: '#0a0a0a', 200: '#737373', 800: '#000000', contrastText: '#a3e635' },
        background: { default: '#0a0a0a', paper: '#111111' },
        text:       { primary: '#ffffff', secondary: '#a3a3a3' },
        divider:    '#333333',
      },
    },
  },

  // ─ Shape ─
  shape: { borderRadius: 0 },

  // ─ Typography: heavy weight ─
  typography: {
    fontWeightBold: 900,
    h1: { fontWeight: 900 },
    h2: { fontWeight: 800 },
    h3: { fontWeight: 800 },
    button: { fontWeight: 800, textTransform: 'uppercase' as const },
  },

  // ─ Component overrides (~15 lines of actual visual work) ─
  components: {
    MuiPaper: {
      styleOverrides: {
        root: hardEdge,
      },
    },
    MuiCard: {
      styleOverrides: {
        root: hardEdge,
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: '0px',
          border: '2px solid #000',
          boxShadow: '4px 4px 0px 0px #000',
          fontWeight: 900,
          textTransform: 'uppercase' as const,
          transition: 'all 100ms steps(3, end)',
          '&:hover': {
            transform: 'translate(-3px, -3px)',
            boxShadow: '7px 7px 0px 0px #000',
          },
          '&:active': {
            transform: 'translate(2px, 2px)',
            boxShadow: '2px 2px 0px 0px #000',
          },
          '[data-color-scheme="dark"] &': {
            border: '2px solid #a3e635',
            boxShadow: '4px 4px 0px 0px #a3e635',
          },
          '[data-color-scheme="dark"] &:hover': {
            boxShadow: '7px 7px 0px 0px #a3e635',
          },
          '[data-color-scheme="dark"] &:active': {
            boxShadow: '2px 2px 0px 0px #a3e635',
          },
        },
        contained: {
          background: '#a3e635',
          color: '#000',
          '&:hover': {
            background: '#bef264',
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          borderBottom: '3px solid #000',
          boxShadow: 'none',
          background: '#a3e635',
          color: '#000',
          '[data-color-scheme="dark"] &': {
            borderBottom: '3px solid #a3e635',
            background: '#000000',
            color: '#a3e635',
          },
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          borderRadius: 0,
          borderRight: '3px solid #000',
          boxShadow: '4px 0px 0px 0px #000',
          '[data-color-scheme="dark"] &': {
            borderRight: '3px solid #a3e635',
            boxShadow: '4px 0px 0px 0px #a3e635',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: '0px',
            '& fieldset': { borderWidth: '2px', borderColor: '#000' },
          },
          '[data-color-scheme="dark"] & .MuiOutlinedInput-root fieldset': {
            borderColor: '#a3e635',
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: '0px',
          border: '2px solid #000',
          boxShadow: '3px 3px 0px 0px #000',
          fontWeight: 800,
          '[data-color-scheme="dark"] &': {
            border: '2px solid #a3e635',
            boxShadow: '3px 3px 0px 0px #a3e635',
          },
        },
      },
    },
    MuiCssBaseline: {
      styleOverrides: {
        // Background is driven by palette.background.default → CSS var.
        // Only non-palette styling goes here.
        body: { cursor: 'default' },
      },
    },
  },
};
