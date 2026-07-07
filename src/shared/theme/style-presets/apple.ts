// ── APPLE (custom knobs) ───────────────────────────────────────────────────────
// Brand: #19C6C6 teal, Inter font, 12px radius, ultra-thin 0.5px borders.
// Press feedback: opacity only. Speed: 300ms.
// ─────────────────────────────────────────────────────────────────────────────

// ── Teal primary shades derived from brand #19C6C6 ───────────────────────────
const BRAND = '#00A9A9';
const BRAND_LIGHT = '#4DCCCC';
const BRAND_DARK = '#007F7F';
const BRAND_200 = '#80D5D5';
const BRAND_800 = '#005F5F';
const BRAND_FG = '#FFFFFF';

// ── Semantic tokens ───────────────────────────────────────────────────────────
const BG = '#FFFFFF';
const BG_DARK = '#000000';
const FG = '#1C1C1E';
const FG_DARK = '#F5F5F7';
const CARD = '#FFFFFF';
const BORDER = '#D1D1D6';
const MUTED = '#F2F2F7';
const SUCCESS = '#34C759';
const ERROR = '#FF3B30';
const WARNING = '#FF9500';
const INFO = '#0A84FF';
const SPEED = 300;
const RADIUS = 12;
const BORDER_W = 0.5;

export const applePreset = {
  colorSchemes: {
    light: {
      palette: {
        primary: {
          light: BRAND_LIGHT,
          main: BRAND,
          dark: BRAND_DARK,
          200: BRAND_200,
          800: BRAND_800,
          contrastText: BRAND_FG
        },
        success: { main: SUCCESS },
        error: { main: ERROR },
        warning: { main: WARNING },
        info: { main: INFO },
        background: { default: MUTED, paper: CARD },
        text: { primary: FG, secondary: '#6E6E73' },
        divider: BORDER
      }
    },
    dark: {
      palette: {
        primary: {
          light: BRAND_LIGHT,
          main: BRAND,
          dark: BRAND_DARK,
          200: BRAND_200,
          800: BRAND_800,
          contrastText: BRAND_FG
        },
        success: { main: SUCCESS },
        error: { main: ERROR },
        warning: { main: WARNING },
        info: { main: INFO },
        background: { default: '#000000', paper: '#1C1C1E' },
        text: { primary: '#F5F5F7', secondary: '#A1A1A6' },
        divider: 'rgba(255,255,255,0.10)'
      }
    }
  },

  shape: { borderRadius: 4 }, // sx borderRadius:3 → 3×4 = 12px

  components: {
    MuiPaper: {
      styleOverrides: {
        root: ({ theme }: { theme: any }) => ({
          borderRadius: `${RADIUS}px`,
          border: `${BORDER_W}px solid ${BORDER}`,
          backgroundColor: theme.vars.palette.background.paper,
          boxShadow: 'none',
          backgroundImage: 'none',
          '[data-color-scheme="dark"] &': {
            border: `${BORDER_W}px solid rgba(255,255,255,0.10)`,
            backgroundColor: theme.vars.palette.background.paper
          }
        })
      }
    },
    MuiCard: {
      styleOverrides: {
        root: ({ theme }: { theme: any }) => ({
          borderRadius: `${RADIUS}px`,
          border: `${BORDER_W}px solid ${BORDER}`,
          backgroundColor: theme.vars.palette.background.paper,
          boxShadow: 'none',
          '[data-color-scheme="dark"] &': {
            border: `${BORDER_W}px solid rgba(255,255,255,0.10)`,
            backgroundColor: theme.vars.palette.background.paper
          }
        })
      }
    },
    MuiButton: {
      styleOverrides: {
        root: {
          minHeight: 40,
          padding: '10px 18px',
          borderRadius: '980px',
          fontWeight: 600,
          fontSize: '0.875rem',
          fontFamily: 'Inter, sans-serif',
          textTransform: 'none' as const,
          letterSpacing: '-0.01em',
          transition: `all ${SPEED}ms cubic-bezier(0.32,0.72,0,1)`,
          '&:hover': { opacity: 0.9 },
          '&:active': { opacity: 0.8 }
        },
        sizeSmall: {
          minHeight: 30,
          padding: '6px 12px',
          fontSize: '0.75rem'
        },
        sizeLarge: {
          minHeight: 46,
          padding: '12px 20px',
          fontSize: '0.9375rem'
        },
        contained: {
          backgroundColor: BRAND,
          boxShadow: 'none',
          '&:hover': {
            backgroundColor: BRAND_LIGHT,
            boxShadow: 'none'
          }
        }
      }
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          minHeight: 40,
          minWidth: 40,
          borderRadius: '980px'
        },
        sizeSmall: {
          minHeight: 30,
          minWidth: 30
        },
        sizeLarge: {
          minHeight: 50,
          minWidth: 50
        }
      }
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
            color: '#F5F5F7'
          }
        }
      }
    },
    MuiChip: {
      styleOverrides: {
        root: () => ({
          borderRadius: '980px',
          fontSize: '0.75rem',
          fontWeight: 600,
          padding: '6px 12px',
          border: `${BORDER_W}px solid ${BORDER}`,
          '[data-color-scheme="dark"] &': {
            border: `${BORDER_W}px solid rgba(255,255,255,0.16)`
          }
        })
      }
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          minHeight: 40,
          borderRadius: `${RADIUS}px`,
          backgroundColor: CARD,
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: BORDER,
            borderWidth: '1px'
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: '#E5E5EA'
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: BRAND,
            borderWidth: '2px'
          },
          '[data-color-scheme="dark"] &': {
            backgroundColor: 'rgba(255,255,255,0.04)'
          },
          '[data-color-scheme="dark"] & .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(255,255,255,0.16)'
          },
          '[data-color-scheme="dark"] &:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(255,255,255,0.28)'
          },
          '[data-color-scheme="dark"] &.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: BRAND_LIGHT
          }
        },
        input: {
          padding: '10px 14px',
          fontSize: '0.9375rem',
          lineHeight: '1.3125',
          color: FG,
          '&::placeholder': {
            color: '#6E6E73',
            opacity: 1
          },
          '[data-color-scheme="dark"] &': {
            color: FG_DARK
          },
          '[data-color-scheme="dark"] &::placeholder': {
            color: '#A1A1A6'
          }
        }
      }
    },
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          WebkitFontSmoothing: 'antialiased',
          fontFamily: 'Inter, sans-serif',
          fontWeight: 400,
          backgroundColor: BG,
          color: FG,
          '[data-color-scheme="dark"] &': {
            backgroundColor: BG_DARK,
            color: FG_DARK
          }
        }
      }
    }
  }
};
