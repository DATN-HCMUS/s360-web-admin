import { Box, Chip, Paper, Skeleton, Stack, Typography } from '@mui/material';
import { ArrowDownward, ArrowUpward } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  subLabel: string;
  color: string;
  bgColor: string;
  badge?: string;
  isLoading?: boolean;
  badgeIsPositive?: boolean;
}

const StatCard = ({ icon, label, value, subLabel, color, bgColor, badge, isLoading, badgeIsPositive = true }: StatCardProps) => {
  const { i18n } = useTranslation();
  const formatNum = (n: number) => new Intl.NumberFormat(i18n.language === 'en' ? 'en-US' : 'vi-VN').format(n);

  return (
    <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', height: '100%' }}>
    {isLoading ? (
      <Stack spacing={1.5}>
        <Skeleton variant="rounded" width={44} height={44} sx={{ borderRadius: 2 }} />
        <Skeleton variant="text" width="45%" height={40} />
        <Skeleton variant="text" width="65%" height={18} />
      </Stack>
    ) : (
      <Stack spacing={2}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
          <Box sx={{ p: 1.25, borderRadius: 2.5, bgcolor: bgColor, color, display: 'inline-flex' }}>{icon}</Box>
          {badge && (
            <Chip
              size="small"
              icon={
                badgeIsPositive ? (
                  <ArrowUpward sx={{ fontSize: '12px !important' }} />
                ) : (
                  <ArrowDownward sx={{ fontSize: '12px !important' }} />
                )
              }
              label={badge}
              color={badgeIsPositive ? 'success' : 'error'}
              variant="outlined"
              sx={{ height: 22, fontSize: '0.7rem' }}
            />
          )}
        </Stack>
        <Box>
          <Typography variant="h3" fontWeight={700} sx={{ lineHeight: 1.2, mb: 0.25 }}>
            {typeof value === 'number' ? formatNum(value) : value}
          </Typography>
          <Typography variant="body2" fontWeight={600} sx={{ mb: 0.25 }}>
            {label}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {subLabel}
          </Typography>
        </Box>
      </Stack>
    )}
  </Paper>
  );
};

export default StatCard;
