import { useNavigate, useLocation } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import { Construction, ArrowBack } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';

// ==============================|| COMING SOON / FEATURE NOT AVAILABLE PAGE ||============================== //

export default function ComingSoon() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();

  // Derive a readable feature name from the URL path segment
  const segment = location.pathname.split('/').filter(Boolean).pop() ?? 'page';
  const featureName = segment.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <Box
      sx={{
        minHeight: '60vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 4
      }}
    >
      <Stack alignItems="center" spacing={3} sx={{ maxWidth: 480, textAlign: 'center' }}>
        {/* Icon badge */}
        <Box
          sx={{
            width: 80,
            height: 80,
            borderRadius: 3,
            bgcolor: (t) => alpha(t.palette.warning.main, 0.12),
            border: '1.5px dashed',
            borderColor: 'warning.main',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'warning.main'
          }}
        >
          <Construction sx={{ fontSize: 40 }} />
        </Box>

        {/* Heading */}
        <Stack spacing={1}>
          <Typography variant="h3" fontWeight={700}>
            {featureName}
          </Typography>
          <Typography variant="h5" color="text.secondary" fontWeight={400}>
            {t('comingSoon.featureDeveloping')}
          </Typography>
        </Stack>

        {/* Description */}
        <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.8 }}>
          {t('comingSoon.notAvailable')}
          <br />
          {t('comingSoon.comeBackLater')}
        </Typography>

        {/* Back button */}
        <Button variant="outlined" startIcon={<ArrowBack />} onClick={() => navigate(-1)}>
          {t('comingSoon.back')}
        </Button>
      </Stack>
    </Box>
  );
}
