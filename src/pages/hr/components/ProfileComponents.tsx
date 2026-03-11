import { Box, Typography, Stack, alpha, useTheme } from '@mui/material';
import MainCard from 'components/cards/MainCard';
import { useTranslation } from 'hooks/useTranslation';

// ==============================|| SECTION CARD COMPONENT ||============================== //

export interface SectionCardProps {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}

export const SectionCard = ({ icon, title, subtitle, children, action }: SectionCardProps) => {
  const theme = useTheme();
  return (
    <MainCard
      content={false}
      sx={{
        borderRadius: 4,
        overflow: 'hidden',
        border: '1px solid',
        borderColor: 'divider',
        transition: 'box-shadow 0.2s ease',
        '&:hover': {
          boxShadow: `0 4px 20px ${alpha(theme.palette.primary.main, 0.08)}`
        }
      }}
    >
      <Box sx={{ p: 3 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2.5 }}>
          <Stack direction="row" alignItems="center" gap={1.5}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2.5,
                bgcolor: alpha(theme.palette.primary.main, 0.1),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'primary.main'
              }}
            >
              {icon}
            </Box>
            <Box>
              <Typography variant="h5" fontWeight={700}>
                {title}
              </Typography>
              {subtitle && (
                <Typography variant="caption" color="text.secondary">
                  {subtitle}
                </Typography>
              )}
            </Box>
          </Stack>
          {action}
        </Stack>
        {children}
      </Box>
    </MainCard>
  );
};

// ==============================|| INFO ROW COMPONENT ||============================== //

export interface InfoRowProps {
  icon: React.ReactNode;
  label: string;
  value: string | null | undefined;
  link?: boolean;
}

export const InfoRow = ({ icon, label, value, link }: InfoRowProps) => {
  const { t } = useTranslation();
  return (
    <Stack direction="row" alignItems="flex-start" gap={2} sx={{ py: 1 }}>
      <Box sx={{ color: 'text.secondary', mt: 0.25 }}>{icon}</Box>
      <Box sx={{ flex: 1 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
          {label}
        </Typography>
        {link && value ? (
          <Typography
            variant="body2"
            component="a"
            href={value.startsWith('http') ? value : `https://${value}`}
            target="_blank"
            rel="noopener noreferrer"
            sx={{
              display: 'block',
              color: 'primary.main',
              textDecoration: 'none',
              fontWeight: 500,
              '&:hover': { textDecoration: 'underline' }
            }}
          >
            {value}
          </Typography>
        ) : (
          <Typography variant="body2" fontWeight={500} color={value ? 'text.primary' : 'text.disabled'}>
            {value || t('companyProfile.notUpdated')}
          </Typography>
        )}
      </Box>
    </Stack>
  );
};

// ==============================|| STAT CHIP COMPONENT ||============================== //

export interface StatChipProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  color?: string;
}

export const StatChip = ({ icon, label, value, color }: StatChipProps) => {
  const theme = useTheme();
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        px: 2.5,
        py: 1.5,
        borderRadius: 3,
        bgcolor: alpha(color || theme.palette.primary.main, 0.06),
        border: '1px solid',
        borderColor: alpha(color || theme.palette.primary.main, 0.12)
      }}
    >
      <Box sx={{ color: color || 'primary.main', display: 'flex' }}>{icon}</Box>
      <Box>
        <Typography variant="h5" fontWeight={700} lineHeight={1.2}>
          {typeof value === 'number' ? value.toLocaleString() : value}
        </Typography>
        <Typography variant="caption" color="text.secondary" fontWeight={500}>
          {label}
        </Typography>
      </Box>
    </Box>
  );
};
