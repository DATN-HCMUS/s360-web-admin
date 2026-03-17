import { useMemo, ReactNode, useEffect } from 'react';

// material-ui
import { createTheme, ThemeProvider, StyledEngineProvider, type ThemeOptions } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

// third-party
import { merge } from 'lodash-es';

// project imports
import { CSS_VAR_PREFIX, DEFAULT_THEME_MODE } from 'config';
import CustomShadows from './custom-shadows';
import { useConfig } from 'shared/hooks';
import { buildPalette } from './palette';
import Typography from './typography';
import componentsOverrides from './overrides';
import { STYLE_PRESETS } from './style-presets';

// ==============================|| DEFAULT THEME - MAIN ||============================== //

interface ThemeCustomizationProps {
  children: ReactNode;
}

export default function ThemeCustomization({ children }: ThemeCustomizationProps) {
  const {
    state: { borderRadius, fontFamily, outlinedFilled, presetColor, stylePreset }
  } = useConfig();

  const palette = useMemo(() => buildPalette(presetColor), [presetColor]);

  // Sync data-theme attribute on <html> → activates CSS token variables
  // (_theme-tokens.scss: --shadow-sm/md/lg, --speed, --ease per preset)
  // Mirrors the ref project's document.documentElement.setAttribute('data-theme', ...) pattern.
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', stylePreset === 'default' ? '' : stylePreset);
  }, [stylePreset]);

  const themeTypography = useMemo(() => Typography(fontFamily), [fontFamily]);
  const noShadowArray = useMemo(() => Array(25).fill('none') as unknown as ThemeOptions['shadows'], []);

  // ── Base theme options (Berry defaults) ───────────────────────────────────
  const themeOptions = useMemo(
    () => ({
      direction: 'ltr',
      mixins: {
        toolbar: {
          minHeight: '48px',
          padding: '16px',
          '@media (min-width: 600px)': {
            minHeight: '48px'
          }
        }
      },
      spacing: 7,
      shadows: noShadowArray,
      typography: themeTypography,
      colorSchemes: {
        light: {
          palette: palette.light,
          customShadows: CustomShadows(palette.light, 'light')
        },
        // dark scheme is used by <Surface variant="dark"> via data-color-scheme="dark".
        // It mirrors the ref project's .surface-dark CSS class: re-declares all CSS vars
        // at that scope so every MUI child auto-inherits correct contrast.
        dark: {
          palette: palette.dark
        }
      },
      cssVariables: {
        cssVarPrefix: CSS_VAR_PREFIX,
        colorSchemeSelector: 'data-color-scheme'
      }
    }),
    [themeTypography, palette, noShadowArray]
  );

  // ── Merge style preset on top of base options ─────────────────────────────
  // To add a new theme: create src/themes/style-presets/mytheme.ts and register
  // it in src/themes/style-presets/index.ts — that's all.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const preset = useMemo<Record<string, any>>(() => (stylePreset && STYLE_PRESETS[stylePreset]) ?? {}, [stylePreset]);
  const mergedOptions = useMemo(() => merge({}, themeOptions, preset), [themeOptions, preset]);

  const themes = createTheme(mergedOptions as unknown as ThemeOptions);
  themes.shadows = noShadowArray as any;
  themes.components = useMemo(
    () =>
      merge(componentsOverrides(themes, borderRadius, outlinedFilled), preset.components ?? {}, {
        MuiPaper: { styleOverrides: { root: { boxShadow: 'none !important' } } },
        MuiCard: { styleOverrides: { root: { boxShadow: 'none !important' } } },
        MuiAppBar: { styleOverrides: { root: { boxShadow: 'none !important' } } },
        MuiDrawer: { styleOverrides: { paper: { boxShadow: 'none !important' } } },
        MuiDialog: { styleOverrides: { paper: { boxShadow: 'none !important' } } },
        MuiMenu: { styleOverrides: { paper: { boxShadow: 'none !important' } } },
        MuiPopover: { styleOverrides: { paper: { boxShadow: 'none !important' } } },
        MuiFab: { styleOverrides: { root: { boxShadow: 'none !important' } } },
        MuiButton: {
          defaultProps: { disableElevation: true },
          styleOverrides: {
            root: {
              minHeight: '40px !important',
              padding: '10px 18px !important',
              textTransform: 'none !important'
            },
            sizeSmall: {
              minHeight: '40px !important',
              padding: '10px 18px !important',
              fontSize: '0.875rem !important'
            },
            sizeLarge: {
              minHeight: '40px !important',
              padding: '10px 18px !important',
              fontSize: '0.875rem !important'
            }
          }
        }
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [themes, borderRadius, outlinedFilled, noShadowArray]
  );

  return (
    <StyledEngineProvider injectFirst>
      <ThemeProvider disableTransitionOnChange theme={themes} modeStorageKey="theme-mode" defaultMode={DEFAULT_THEME_MODE}>
        <CssBaseline enableColorScheme />
        {children}
      </ThemeProvider>
    </StyledEngineProvider>
  );
}

