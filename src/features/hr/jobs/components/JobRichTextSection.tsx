import { Box, Paper, Stack, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import type { ReactNode } from 'react';

interface JobRichTextSectionProps {
  title: string;
  html: string;
  icon: ReactNode;
}

export default function JobRichTextSection({ title, html, icon }: JobRichTextSectionProps) {
  const theme = useTheme();
  if (!html) return null;
  return (
    <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
        <Box sx={{ color: 'primary.main' }}>{icon}</Box>
        <Typography variant="h5" fontWeight={700}>
          {title}
        </Typography>
      </Stack>
      <Box
        sx={{
          minWidth: 0,
          maxWidth: '100%',
          '& ul, & ol': { pl: 2.5, m: 0 },
          '& li': { mb: 0.5 },
          '& p': { m: 0, mb: 1 },
          '& strong': { fontWeight: 700 },
          '& h1,h2,h3,h4': { mt: 1.5, mb: 0.5 },
          '& *': {
            maxWidth: '100%',
            overflowWrap: 'anywhere',
            wordBreak: 'break-word'
          },
          '& img, & iframe, & table': {
            maxWidth: '100%'
          },
          color: 'text.primary',
          fontSize: '0.9rem',
          lineHeight: 1.7,
          fontFamily: theme.typography.fontFamily
        }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </Paper>
  );
}

