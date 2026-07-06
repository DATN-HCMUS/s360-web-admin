import type { ReactNode } from 'react';
import Box, { type BoxProps } from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { type SxProps, type Theme } from '@mui/material/styles';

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
          width: '100%',
          maxWidth: maxContentWidth,
          mx: 'auto'
        },
        ...(Array.isArray(sx) ? sx : [sx])
      ]}
      {...rest}
    >
      <Stack spacing={contentSpacing}>
        <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" spacing={2}>
          <Box>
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
            <Typography variant="h3" fontWeight={700}>
              {title}
            </Typography>
            {subtitle ? (
              <Typography color="text.secondary">
                {subtitle}
              </Typography>
            ) : null}
          </Box>
          {actions ? (
            <Box sx={{ flexShrink: 0 }}>{actions}</Box>
          ) : null}
        </Stack>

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
