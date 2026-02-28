// ── APPLE (custom knobs) ───────────────────────────────────────────────────────
// Brand: #19C6C6 teal, Inter font, 12px radius, ultra-thin 0.5px borders.
// Press feedback: scale(0.96). Hover: scale(1.02). Speed: 300ms.
// ─────────────────────────────────────────────────────────────────────────────

// ── Teal primary shades derived from brand #19C6C6 ───────────────────────────
const BRAND       = '#00A9A9';
const BRAND_LIGHT = '#4DCCCC';
const BRAND_DARK  = '#007F7F';
const BRAND_200   = '#80D5D5';
const BRAND_800   = '#005F5F';
const BRAND_FG    = '#FFFFFF';

// ── Semantic tokens ───────────────────────────────────────────────────────────
const BG          = '#FFFFFF';
const FG          = '#1C1C1E';
const CARD        = '#FFFFFF';
const BORDER      = '#D1D1D6';
const MUTED       = '#F2F2F7';
const SUCCESS     = '#34C759';
const ERROR       = '#FF3B30';
const WARNING     = '#FF9500';
const INFO        = '#007AFF';
const SPEED       = 300;
const RADIUS      = 12;
const BORDER_W    = 0.5;

export const applePreset = {
  colorSchemes: {
    light: {
      palette: {
        primary: {
          light:        BRAND_LIGHT,
          main:         BRAND,
          dark:         BRAND_DARK,
          200:          BRAND_200,
          800:          BRAND_800,
          contrastText: BRAND_FG,
        },
        success: { main: SUCCESS },
        error:   { main: ERROR   },
        warning: { main: WARNING },
        info:    { main: INFO    },
        background: { default: MUTED, paper: CARD },
        text: { primary: FG, secondary: '#6E6E73' },
        divider: BORDER,
      },
    },
    dark: {
      palette: {
        primary: {
          light:        BRAND_LIGHT,
          main:         BRAND,
          dark:         BRAND_DARK,
          200:          BRAND_200,
          800:          BRAND_800,
          contrastText: BRAND_FG,
        },
        success: { main: SUCCESS },
        error:   { main: ERROR   },
        warning: { main: WARNING },
        info:    { main: INFO    },
        background: { default: '#000000', paper: '#1C1C1E' },
        text: { primary: '#F5F5F7', secondary: '#A1A1A6' },
        divider: 'rgba(255,255,255,0.10)',
      },
    },
  },

  shape: { borderRadius: 4 },   // sx borderRadius:3 → 3×4 = 12px

  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: `${RADIUS}px`,
          border: `${BORDER_W}px solid ${BORDER}`,
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          backgroundImage: 'none',
          '[data-color-scheme="dark"] &': {
            border: `${BORDER_W}px solid rgba(255,255,255,0.10)`,
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: '980px',
          fontWeight: 500,
          fontFamily: 'Inter, sans-serif',
          textTransform: 'none' as const,
          letterSpacing: '-0.01em',
          transition: `all ${SPEED}ms cubic-bezier(0.32,0.72,0,1)`,
          '&:active': { transform: 'scale(0.98)' },
        },
        contained: {
          backgroundColor: BRAND,
          boxShadow: 'none',
          '&:hover': {
            backgroundColor: BRAND_LIGHT,
            boxShadow: 'none',
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          background: `rgba(255,255,255,0.80)`,
          backdropFilter: 'blur(20px) saturate(180%)',
          WebkitBackdropFilter: 'blur(20px) saturate(180%)',
          borderBottom: `${BORDER_W}px solid ${BORDER}`,
          boxShadow: 'none',
          color: FG,
          '[data-color-scheme="dark"] &': {
            background: 'rgba(28,28,30,0.80)',
            borderBottom: `${BORDER_W}px solid rgba(255,255,255,0.08)`,
            color: '#F5F5F7',
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: '980px',
          fontSize: '0.8125rem',
          fontWeight: 500,
          border: `${BORDER_W}px solid ${BORDER}`,
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: BORDER,
            borderWidth: `${BORDER_W}px`,
          },
          '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: BRAND,
          },
          '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: BRAND,
            borderWidth: '1.5px',
            boxShadow: `0 0 0 3px rgba(0,169,169,0.15)`,
          },
        },
      },
    },
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          WebkitFontSmoothing: 'antialiased',
          fontFamily: 'Inter, sans-serif',
          fontWeight: 400,
          backgroundColor: BG,
        },
      },
    },
  },
};
