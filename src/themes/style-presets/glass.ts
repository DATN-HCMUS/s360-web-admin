// ── GLASSMORPHISM ─────────────────────────────────────────────────────────────
// Dreamy, ethereal, dark-first. Cards are translucent glass floating on a
// gradient backdrop. Every surface uses backdropFilter + rgba background.
//
// Switch with: setField('stylePreset', 'glass')
// ─────────────────────────────────────────────────────────────────────────────

// Uses CSS custom properties from _theme-tokens.scss so the surface appearance
// automatically flips between frosted dark (dark mode) and frosted light (light mode).
const glass = {
  background:            'var(--glass-surface)',
  border:                '1px solid var(--glass-surface-border)',
  boxShadow:             'var(--glass-surface-shadow)',
  backdropFilter:        'blur(18px) saturate(180%)',
  WebkitBackdropFilter:  'blur(18px) saturate(180%)',
  borderRadius:          '20px',
  backgroundImage:       'none',
};

export const glassPreset = {
  // ─ Palette: glass uses violet primary + pink secondary, NOT Berry's blue/purple ─
  // Without this, Berry's secondaryDark (#5e35b1) bleeds into EarningCard etc.
  colorSchemes: {
    light: {
      palette: {
        primary: {
          light:         '#c4b5fd',  // violet-300
          main:          '#8b5cf6',  // violet-500
          dark:          '#7c3aed',  // violet-600
          200:           '#ddd6fe',  // violet-200
          800:           '#5b21b6',  // violet-800
          contrastText:  '#ffffff',
        },
        secondary: {
          light:         '#f9a8d4',  // pink-300
          main:          '#f472b6',  // pink-400
          dark:          '#ec4899',  // pink-500
          200:           '#fbcfe8',  // pink-200
          800:           '#db2777',  // pink-600
          contrastText:  '#ffffff',
        },
        // Light glass: frosted surfaces on a soft violet page, dark text.
        background: { default: '#f0effe', paper: 'rgba(255,255,255,0.72)' },
        text: { primary: '#1a1a2e', secondary: 'rgba(26,26,46,0.62)' },
        divider: 'rgba(139,92,246,0.22)',
      },
    },
    // Glass dark: deep space canvas with glowing translucent surfaces. — keep the same dark canvas in both color schemes.
    dark: {
      palette: {
        primary: {
          light:        '#c4b5fd',
          main:         '#8b5cf6',
          dark:         '#7c3aed',
          200:          '#ddd6fe',
          800:          '#5b21b6',
          contrastText: '#ffffff',
        },
        secondary: {
          light:        '#f9a8d4',
          main:         '#f472b6',
          dark:         '#ec4899',
          200:          '#fbcfe8',
          800:          '#db2777',
          contrastText: '#ffffff',
        },
        background: { default: '#0d0d1a', paper: 'rgba(255,255,255,0.04)' },
        text: { primary: '#ffffff', secondary: 'rgba(255,255,255,0.65)' },
        divider: 'rgba(255,255,255,0.10)',
      },
    },
  },

  // ─ Shape: base unit = 4 so borderRadius:3 in sx = 12px, not 60px ─
  // (component overrides below set explicit '20px' where needed)
  shape: { borderRadius: 4 },

  // ─ Component overrides (~15 lines of actual visual work) ─
  components: {
    MuiPaper: {
      styleOverrides: {
        root: glass,
      },
    },
    MuiCard: {
      styleOverrides: {
        root: glass,
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          ...glass,
          borderRadius: 0,
          background: 'var(--glass-appbar-bg)',
          borderBottom: glass.border,
          boxShadow: '0 1px 20px rgba(0,0,0,0.25)',
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          ...glass,
          borderRadius: 0,
          borderRight: glass.border,
          background: 'var(--glass-drawer-bg)',
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          ...glass,
          backgroundImage: 'none',
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          ...glass,
          background: 'var(--glass-menu-bg)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        contained: {
          background: 'linear-gradient(135deg, rgba(244,114,182,0.8), rgba(139,92,246,0.8))',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(244,114,182,0.3)',
          '&:hover': {
            background: 'linear-gradient(135deg, rgba(244,114,182,1), rgba(139,92,246,1))',
          },
        },
      },
    },
    // Gradient backdrop on html body — the defining visual of glassmorphism.
    // CSS vars in _theme-tokens.scss flip these automatically per color scheme.
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundImage:    'var(--glass-body-gradient)',
          backgroundAttachment: 'fixed',
          backgroundColor:    'var(--glass-body-bg)',
        },
      },
    },
  },
};
