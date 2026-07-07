// project imports
import { extendPaletteWithChannels } from 'shared/utils/colorUtils';

// assets
import defaultColor from './theme/default';

// ==============================|| DEFAULT THEME - PALETTE ||============================== //

export function buildPalette(presetColor) {
  let colors;
  switch (presetColor) {
    case 'default':
    default:
      colors = defaultColor;
  }

  const lightColors = {
    primary: {
      light: colors.primaryLight,
      main: colors.primaryMain,
      dark: colors.primaryDark,
      200: colors.primary200,
      800: colors.primary800
    },
    secondary: {
      light: colors.secondaryLight,
      main: colors.secondaryMain,
      dark: colors.secondaryDark,
      200: colors.secondary200,
      800: colors.secondary800
    },
    error: {
      light: colors.errorLight,
      main: colors.errorMain,
      dark: colors.errorDark
    },
    orange: {
      light: colors.orangeLight,
      main: colors.orangeMain,
      dark: colors.orangeDark
    },
    warning: {
      light: colors.warningLight,
      main: colors.warningMain,
      dark: colors.warningDark,
      contrastText: '#FFFFFF'
    },
    success: {
      light: colors.successLight,
      200: colors.success200,
      main: colors.successMain,
      dark: colors.successDark
    },
    grey: {
      50: colors.grey50,
      100: colors.grey100,
      500: colors.grey500,
      600: colors.grey600,
      700: colors.grey700,
      900: colors.grey900
    },
    dark: {
      light: colors.darkTextPrimary,
      main: colors.darkLevel1,
      dark: colors.darkLevel2,
      800: colors.darkBackground,
      900: colors.darkPaper
    },
    text: {
      primary: colors.grey900,
      secondary: colors.grey600,
      dark: colors.grey900,
      hint: 'rgba(60, 60, 67, 0.38)',
      heading: colors.grey900
    },
    divider: colors.grey300,
    background: {
      paper: colors.paper,
      default: colors.paper
    }
  };

  // ── Dark colour scheme (used by <Surface variant="dark"> and data-color-scheme="dark") ──
  const darkColors = {
    primary: {
      light: colors.darkPrimaryLight,
      main: colors.darkPrimaryMain,
      dark: colors.darkPrimaryDark,
      200: colors.darkPrimary200,
      800: colors.darkPrimary800,
      contrastText: '#fff'
    },
    secondary: {
      light: colors.darkSecondaryLight,
      main: colors.darkSecondaryMain,
      dark: colors.darkSecondaryDark,
      200: colors.darkSecondary200,
      800: colors.darkSecondary800,
      contrastText: '#fff'
    },
    error: { light: colors.errorLight, main: colors.errorMain, dark: colors.errorDark, contrastText: '#FFFFFF' },
    warning: { light: colors.warningLight, main: colors.warningMain, dark: colors.warningDark, contrastText: '#FFFFFF' },
    success: { light: colors.successLight, main: colors.successMain, dark: colors.successDark, contrastText: '#FFFFFF' },
    text: {
      primary: colors.darkTextPrimary,
      secondary: colors.darkTextSecondary,
      // Mirror light-mode custom tokens so CSS vars are defined in dark scheme too.
      // Without these, --palette-text-dark and --palette-text-heading fall back
      // to their light values (grey900 = #121926) making text invisible on dark bg.
      dark: colors.darkTextTitle,
      heading: colors.darkTextTitle
    },
    background: {
      default: colors.darkBackground,
      paper: colors.darkPaper
    },
    divider: 'rgba(255,255,255,0.12)'
  };

  const commonColor = { common: { black: colors.darkPaper, white: '#fff' } };

  const extendedLight = extendPaletteWithChannels(lightColors);
  const extendedDark = extendPaletteWithChannels(darkColors);
  const extendedCommon = extendPaletteWithChannels(commonColor);

  return {
    light: {
      mode: 'light',
      ...extendedCommon,
      ...extendedLight
    },
    dark: {
      mode: 'dark',
      ...extendedCommon,
      ...extendedDark
    }
  };
}
