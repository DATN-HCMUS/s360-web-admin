/**
 * MUI module augmentation for Berry template's custom theme extensions.
 * This file teaches TypeScript about Berry's custom palette keys and
 * typography variants so they don't produce "does not exist" errors.
 */
import '@mui/material/styles';

declare module '@mui/material/styles' {
  // Berry extends PaletteColor with shade keys (e.g. primary[200], secondary[800])
  interface PaletteColor {
    200?: string;
    800?: string;
  }
  interface SimplePaletteColorOptions {
    200?: string;
    800?: string;
  }

  // Berry extends Typography with avatar helper shapes
  interface TypographyVariants {
    commonAvatar: React.CSSProperties;
    smallAvatar: React.CSSProperties;
    mediumAvatar: React.CSSProperties;
    largeAvatar: React.CSSProperties;
  }
  interface TypographyVariantsOptions {
    commonAvatar?: React.CSSProperties;
    smallAvatar?: React.CSSProperties;
    mediumAvatar?: React.CSSProperties;
    largeAvatar?: React.CSSProperties;
  }
}
