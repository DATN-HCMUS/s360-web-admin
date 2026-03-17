import { type ReactNode } from 'react';
import Box, { type BoxProps } from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';

/**
 * Surface — the MUI equivalent of the ref project's `.surface-dark` CSS class.
 *
 * The ref pattern: applying a CSS class re-declares all CSS custom properties
 * (--background, --foreground, --card, etc.) at that scope so every child
 * component inherits the right contrast automatically.
 *
 * In MUI v7 with cssVariables + colorSchemes, the same effect is achieved by
 * setting `data-color-scheme="dark"` on a container. MUI generates
 * `[data-color-scheme="dark"] { --mui-palette-background-default: ...; ... }`
 * so every MUI component inside receives the dark-scheme CSS vars.
 *
 * Usage:
 *   <Surface variant="dark">
 *     <Typography>This text is automatically light-on-dark</Typography>
 *     <Button>This button uses dark-scheme palette</Button>
 *   </Surface>
 *
 *   <Surface variant="brand" color="secondary.dark" bgColor={theme.palette.secondary.dark}>
 *     <Typography>Auto-contrast white text on secondary.dark</Typography>
 *   </Surface>
 */

type SurfaceVariant = 'dark' | 'brand' | 'colored';

interface SurfaceProps extends BoxProps {
  variant?: SurfaceVariant;
  /** For 'brand'/'colored' — the background hex for getContrastText calculation */
  contrastBg?: string;
  children: ReactNode;
}

export default function Surface({ variant = 'dark', contrastBg, children, sx, ...rest }: SurfaceProps) {
  const theme = useTheme();

  if (variant === 'dark') {
    // Flip to dark color scheme — all MUI vars inside use dark palette
    return (
      <Box data-color-scheme="dark" sx={{ isolation: 'isolate', ...sx }} {...rest}>
        {children}
      </Box>
    );
  }

  if ((variant === 'brand' || variant === 'colored') && contrastBg) {
    // Keep background as-is; auto-compute text color for readability
    const textColor = theme.palette.getContrastText(contrastBg);
    return (
      <Box sx={{ color: textColor, ...sx }} {...rest}>
        {children}
      </Box>
    );
  }

  return (
    <Box sx={sx} {...rest}>
      {children}
    </Box>
  );
}

