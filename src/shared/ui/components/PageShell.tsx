import type { ReactNode } from 'react';
import Box, { type BoxProps } from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { alpha, type SxProps, type Theme } from '@mui/material/styles';

interface PageShellProps extends Omit<BoxProps, 'title'> {
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  contentSpacing?: number;
  maxContentWidth?: number | string;
  eyebrow?: ReactNode;
  headerSx?: SxProps<Theme>;
  bodySx?: SxProps<Theme>;
}

export default function PageShell({
  title,
  subtitle,
  actions,
  children,
  contentSpacing = 2.5,
  maxContentWidth = 1440,
  eyebrow,
  headerSx,
  bodySx,
  sx,
  ...rest
}: PageShellProps) {
  return (
    <Box
      sx={[
        {
          position: 'relative',
          width: '100%',
          maxWidth: maxContentWidth,
          mx: 'auto',
          '&::before': {
            content: '""',
            position: 'absolute',
            inset: { xs: '-22px -10px auto -10px', md: '-30px -16px auto -16px' },
            height: { xs: 150, md: 190 },
            pointerEvents: 'none',
            zIndex: 0,
            background: (theme) =>
              `radial-gradient(130% 110% at 100% 0%, ${alpha(theme.palette.primary.main, 0.14)} 0%, ${alpha(theme.palette.primary.main, 0)} 62%)`
          }
        },
        ...(Array.isArray(sx) ? sx : [sx])
      ]}
      {...rest}
    >
      <Stack spacing={contentSpacing} sx={{ position: 'relative', zIndex: 1 }}>
        <Box
          sx={[
            {
              position: 'relative',
              overflow: 'hidden',
              borderRadius: { xs: 3, md: 4 },
              border: '1px solid',
              borderColor: 'divider',
              px: { xs: 2, md: 3 },
              py: { xs: 2, md: 2.6 },
              bgcolor: 'background.paper',
              boxShadow: 'var(--shadow-md)',
              backgroundImage: (theme) =>
                `linear-gradient(140deg, ${alpha(theme.palette.primary.main, 0.11)} 0%, ${alpha(theme.palette.background.paper, 0)} 52%)`
            },
            ...(Array.isArray(headerSx) ? headerSx : [headerSx])
          ]}
        >
          <Stack direction={{ xs: 'column', md: 'row' }} alignItems={{ md: 'flex-start' }} justifyContent="space-between" spacing={1.5}>
            <Box sx={{ minWidth: 0 }}>
              {eyebrow ? (
                <Typography
                  variant="overline"
                  sx={{
                    display: 'block',
                    color: 'text.secondary',
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    mb: 0.2
                  }}
                >
                  {eyebrow}
                </Typography>
              ) : null}
              <Typography variant="h3" sx={{ fontWeight: 800, letterSpacing: '-0.012em', lineHeight: 1.15 }}>
                {title}
              </Typography>
              {subtitle ? (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.6, maxWidth: 760 }}>
                  {subtitle}
                </Typography>
              ) : null}
            </Box>
            {actions ? (
              <Box sx={{ width: { xs: '100%', md: 'auto' }, '& .MuiButton-root': { width: { xs: '100%', md: 'auto' } } }}>{actions}</Box>
            ) : null}
          </Stack>
        </Box>

        <Box
          sx={[
            {
              display: 'grid',
              gap: contentSpacing
            },
            ...(Array.isArray(bodySx) ? bodySx : [bodySx])
          ]}
        >
          {children}
        </Box>
      </Stack>
    </Box>
  );
}
