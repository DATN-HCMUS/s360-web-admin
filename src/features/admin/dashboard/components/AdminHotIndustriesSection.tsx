import { Box, Chip, LinearProgress, Skeleton, Stack, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { ArrowDownward, ArrowUpward, Lightbulb } from '@mui/icons-material';
import SectionCard from 'shared/ui/components/SectionCard';
import { useTranslation } from 'react-i18next';
import type { MarketIndustryItem } from '../hooks/useAdminMarketInsights';

interface AdminHotIndustriesSectionProps {
  industries: MarketIndustryItem[];
  isLoading?: boolean;
}

export default function AdminHotIndustriesSection({ industries, isLoading }: AdminHotIndustriesSectionProps) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const formatNum = (n: number) => new Intl.NumberFormat(i18n.language === 'en' ? 'en-US' : 'vi-VN').format(n);

  const titleHeader = (
    <Stack direction="row" spacing={1} alignItems="center">
      <Lightbulb color="warning" />
      <Box>
        <Typography variant="h5" fontWeight={700}>
          {t('admin.dashboard.hotIndustriesTitle', 'Ngành nghề nóng theo lượt ứng tuyển')}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {t('admin.dashboard.hotIndustriesSub', 'Dữ liệu 30 ngày gần nhất')}
        </Typography>
      </Box>
    </Stack>
  );

  if (isLoading) {
    return (
      <SectionCard title={titleHeader} sx={{ mb: 3 }}>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {[1, 2, 3, 4].map((item) => (
            <Box key={item}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Skeleton variant="rounded" width={28} height={28} />
                  <Box>
                    <Skeleton width={140} height={20} />
                    <Skeleton width={80} height={14} />
                  </Box>
                </Stack>
                <Skeleton width={50} height={20} />
              </Stack>
              <Skeleton variant="rounded" height={8} />
            </Box>
          ))}
        </Stack>
      </SectionCard>
    );
  }

  if (industries.length === 0) {
    return (
      <SectionCard title={titleHeader} sx={{ mb: 3 }}>
        <Typography variant="body2" color="text.secondary" sx={{ py: 5, textAlign: 'center' }}>
          {t('common.noData', 'Chưa có dữ liệu')}
        </Typography>
      </SectionCard>
    );
  }

  const maxApps = Math.max(...industries.map((i) => i.applications), 1);

  return (
    <SectionCard title={titleHeader} sx={{ mb: 3 }}>
      <Stack spacing={2} sx={{ pt: 1 }}>
        {industries.map((ind, idx) => {
          const pct = Math.round((ind.applications / maxApps) * 100);
          const colors = [
            theme.palette.primary.main,
            theme.palette.success.main,
            theme.palette.info.main,
            theme.palette.warning.main,
            theme.palette.secondary.main,
            theme.palette.error.main
          ];
          const color = colors[idx % colors.length];
          return (
            <Box key={ind.id}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Box
                    sx={{
                      width: 28,
                      height: 28,
                      borderRadius: 1.5,
                      bgcolor: alpha(color, 0.15),
                      color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.7rem',
                      fontWeight: 700
                    }}
                  >
                    {idx + 1}
                  </Box>
                  <Box>
                    <Typography variant="body2" fontWeight={600}>
                      {ind.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {t('admin.dashboard.jobsCount', '{{total}} tin tuyển dụng', { total: formatNum(ind.jobs) })}
                    </Typography>
                  </Box>
                </Stack>
                <Stack alignItems="flex-end" spacing={0.25}>
                  <Typography variant="body2" fontWeight={700} sx={{ color }}>
                    {formatNum(ind.applications)}
                  </Typography>
                  <Chip
                    size="small"
                    icon={
                      ind.growth >= 0 ? (
                        <ArrowUpward sx={{ fontSize: '11px !important' }} />
                      ) : (
                        <ArrowDownward sx={{ fontSize: '11px !important' }} />
                      )
                    }
                    label={`${ind.growth >= 0 ? '+' : ''}${ind.growth}%`}
                    color={ind.growth >= 0 ? 'success' : 'error'}
                    variant="outlined"
                    sx={{ height: 20, fontSize: '0.65rem', '& .MuiChip-label': { px: 0.5 } }}
                  />
                </Stack>
              </Stack>
              <LinearProgress
                variant="determinate"
                value={pct}
                sx={{
                  height: 8,
                  borderRadius: 4,
                  bgcolor: alpha(color, 0.1),
                  '& .MuiLinearProgress-bar': { bgcolor: color, borderRadius: 4 }
                }}
              />
            </Box>
          );
        })}
      </Stack>
    </SectionCard>
  );
}
