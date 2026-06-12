// Reusable dark/light mode toggle button.
// Uses MUI's useColorScheme — automatically syncs with ThemeProvider's
// modeStorageKey ("theme-mode") and sets data-color-scheme on <html>.
import { useColorScheme } from '@mui/material/styles';
import { alpha } from '@mui/material/styles';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import { useTranslation } from 'react-i18next';

interface DarkModeToggleProps {
  /** Extra sx forwarded to the IconButton */
  sx?: object;
  size?: 'small' | 'medium' | 'large';
}

export default function DarkModeToggle({ sx, size = 'medium' }: DarkModeToggleProps) {
  const { t } = useTranslation();
  const { mode, systemMode, setMode } = useColorScheme();

  // 'system' defers to OS preference — resolve to actual applied value
  const resolved = mode === 'system' ? (systemMode ?? 'light') : (mode ?? 'light');
  const isDark = resolved === 'dark';

  const toggle = () => setMode(isDark ? 'light' : 'dark');

  return (
    <Tooltip title={isDark ? t('common.lightMode') : t('common.darkMode')}>
      <IconButton
        onClick={toggle}
        size={size}
        sx={{
          borderRadius: 2,
          color: isDark ? 'warning.main' : 'text.secondary',
          bgcolor: (theme) => (isDark ? alpha(theme.palette.warning.main, 0.12) : alpha(theme.palette.text.secondary, 0.08)),
          '&:hover': {
            bgcolor: (theme) => (isDark ? alpha(theme.palette.warning.main, 0.22) : alpha(theme.palette.text.secondary, 0.14))
          },
          ...sx
        }}
      >
        {isDark ? (
          <LightModeOutlinedIcon fontSize={size === 'small' ? 'small' : 'medium'} />
        ) : (
          <DarkModeOutlinedIcon fontSize={size === 'small' ? 'small' : 'medium'} />
        )}
      </IconButton>
    </Tooltip>
  );
}
