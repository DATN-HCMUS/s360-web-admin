import type { ReactNode } from 'react';
import { Box, Chip, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { ShieldRounded, VerifiedUserRounded } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import LanguageToggle from 'components/LanguageToggle';

interface AuthWorkspaceShellProps {
  badgeLabel: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}

export default function AuthWorkspaceShell({ badgeLabel, title, subtitle, children }: AuthWorkspaceShellProps) {
  const { t } = useTranslation();

  const shellHighlights = [t('auth.shellHighlight1'), t('auth.shellHighlight2'), t('auth.shellHighlight3')];

  return (
    <Box
      sx={{
        position: 'relative',
        minHeight: '100vh',
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', lg: 'minmax(420px, 560px) minmax(420px, 520px)' },
        gap: { xs: 2, lg: 6 },
        alignItems: 'center',
        justifyContent: 'center',
        px: { xs: 2, md: 4, lg: 6 },
        py: { xs: 3, md: 4 },
        bgcolor: 'background.default',
        background: (theme) =>
          `radial-gradient(1200px 620px at 4% -12%, ${alpha(theme.palette.primary.main, 0.2)} 0%, transparent 60%),
           radial-gradient(900px 500px at 102% 18%, ${alpha(theme.palette.secondary.main, 0.16)} 0%, transparent 58%),
           linear-gradient(180deg, ${alpha(theme.palette.background.paper, 0.95)} 0%, ${theme.palette.background.default} 100%)`
      }}
    >
      <Stack
        spacing={3}
        sx={{
          display: { xs: 'none', lg: 'flex' },
          pr: { lg: 1, xl: 4 }
        }}
      >
        <Chip
          icon={<VerifiedUserRounded sx={{ fontSize: '1rem !important' }} />}
          label={badgeLabel}
          color="primary"
          variant="outlined"
          sx={{ width: 'fit-content', fontWeight: 700, letterSpacing: 0.3 }}
        />
        <Stack spacing={1.25}>
          <Typography variant="h2" sx={{ fontWeight: 800, letterSpacing: -1.1, maxWidth: 520 }}>
            {title}
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 520 }}>
            {subtitle}
          </Typography>
        </Stack>

        <Stack spacing={1.5} sx={{ pt: 1 }}>
          {shellHighlights.map((item) => (
            <Stack key={item} direction="row" spacing={1.25} alignItems="center">
              <Box
                sx={(theme) => ({
                  width: 26,
                  height: 26,
                  borderRadius: 1.5,
                  display: 'grid',
                  placeItems: 'center',
                  color: 'primary.main',
                  bgcolor: alpha(theme.palette.primary.main, 0.12)
                })}
              >
                <ShieldRounded sx={{ fontSize: 16 }} />
              </Box>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {item}
              </Typography>
            </Stack>
          ))}
        </Stack>
      </Stack>

      <Box sx={{ position: 'absolute', right: { xs: 16, sm: 24 }, top: { xs: 16, sm: 24 }, zIndex: 10 }}>
        <LanguageToggle />
      </Box>

      <Box sx={{ width: '100%', maxWidth: 520, justifySelf: 'center' }}>{children}</Box>
    </Box>
  );
}
