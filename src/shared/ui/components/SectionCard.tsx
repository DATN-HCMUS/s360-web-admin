import type { ReactNode } from 'react';
import Card, { type CardProps } from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import { alpha, type SxProps, type Theme } from '@mui/material/styles';

interface SectionCardProps extends Omit<CardProps, 'title'> {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  contentSx?: SxProps<Theme>;
  children: ReactNode;
  showDivider?: boolean;
  tone?: 'default' | 'muted' | 'accent';
}

export default function SectionCard({
  title,
  description,
  actions,
  contentSx,
  children,
  showDivider = true,
  tone = 'default',
  sx,
  ...rest
}: SectionCardProps) {
  const hasHeader = Boolean(title) || Boolean(description) || Boolean(actions);

  const toneSx: SxProps<Theme> = {
    ...(tone === 'accent'
      ? {
          bgcolor: 'background.paper',
          borderColor: 'primary.light'
        }
      : tone === 'muted'
        ? {
            bgcolor: 'action.hover',
            borderColor: 'divider'
          }
        : {
            bgcolor: 'background.paper',
            borderColor: 'divider'
          })
  };

  return (
    <Card
      variant="outlined"
      sx={[
        {
          borderRadius: { xs: 3, md: 3.5 },
          boxShadow: 'var(--shadow-sm)'
        },
        toneSx,
        ...(Array.isArray(sx) ? sx : [sx])
      ]}
      {...rest}
    >
      {hasHeader ? (
        <>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            justifyContent="space-between"
            spacing={1.25}
            sx={{
              px: 2.5,
              pt: 2.2,
              pb: 1.65,
              bgcolor: 'action.hover'
            }}
          >
            <Box>
              {title ? (
                <Typography variant="h6" fontWeight={800} sx={{ letterSpacing: '-0.01em' }}>
                  {title}
                </Typography>
              ) : null}
              {description ? (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  {description}
                </Typography>
              ) : null}
            </Box>
            {actions ? <Box>{actions}</Box> : null}
          </Stack>
          {showDivider ? <Divider /> : null}
        </>
      ) : null}

      <Box
        sx={[
          {
            p: { xs: 2, md: 2.5 }
          },
          ...(Array.isArray(contentSx) ? contentSx : [contentSx])
        ]}
      >
        {children}
      </Box>
    </Card>
  );
}
