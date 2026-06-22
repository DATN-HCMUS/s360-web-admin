/* eslint-disable no-unused-vars, @typescript-eslint/no-unused-vars */
// Reusable language toggle button for switching between English (en) and Vietnamese (vi).
// Uses the custom useTranslation hook — changes language via i18n and persists to localStorage.
import { useTranslation } from 'shared/hooks';
import { useTranslation as useI18nTranslation } from 'react-i18next';
import { alpha } from '@mui/material/styles';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import LanguageOutlinedIcon from '@mui/icons-material/LanguageOutlined';

interface LanguageToggleProps {
  /** Extra sx forwarded to the IconButton */
  sx?: object;
  size?: 'small' | 'medium' | 'large';
}

export default function LanguageToggle({ sx, size = 'medium' }: LanguageToggleProps) {
  const { currentLanguage, changeLanguage } = useTranslation();
  const { t } = useI18nTranslation();
  const isVietnamese = currentLanguage === 'vi';
  const nextLang = isVietnamese ? 'en' : 'vi';
  const label = isVietnamese ? 'EN' : 'VI';

  const toggle = () => changeLanguage(nextLang);

  return (
    <Tooltip title={isVietnamese ? t('language.switchToEn') : t('language.switchToVi')}>
      <IconButton
        onClick={toggle}
        size={size}
        sx={{
          borderRadius: 2,
          color: 'text.secondary',
          bgcolor: (theme) => alpha(theme.palette.text.secondary, 0.08),
          fontWeight: 700,
          fontSize: size === 'small' ? '0.7rem' : '0.75rem',
          minWidth: size === 'small' ? 30 : 36,
          letterSpacing: 0.5,
          '&:hover': {
            bgcolor: (theme) => alpha(theme.palette.text.secondary, 0.14)
          },
          ...sx
        }}
      >
        {label}
      </IconButton>
    </Tooltip>
  );
}
