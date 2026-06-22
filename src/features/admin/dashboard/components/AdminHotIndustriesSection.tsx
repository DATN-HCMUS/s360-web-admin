import { Box, Chip, LinearProgress, Stack, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { ArrowDownward, ArrowUpward, Lightbulb } from '@mui/icons-material';
import SectionCard from 'shared/ui/components/SectionCard';
import type { MarketIndustryItem } from '../hooks/useAdminMarketInsights';

const formatNum = (n: number) => new Intl.NumberFormat('vi-VN').format(n);

interface AdminHotIndustriesSectionProps {
  industries: MarketIndustryItem[];
}

export default function AdminHotIndustriesSection({ industries }: AdminHotIndustriesSectionProps) {
  const theme = useTheme();

  if (industries.length === 0) {
    return (
      <SectionCard
        title={
          <Stack direction="row" spacing={1} alignItems="center">
            <Lightbulb color="warning" />
            <Box>
              <Typography variant="h5" fontWeight={700}>
                Ngành nghề nóng theo lượt ứng tuyển
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Chưa có dữ liệu
              </Typography>
            </Box>
          </Stack>
        }
        sx={{ mb: 3 }}
      >
        <Typography variant="body2" color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
          Đang tải dữ liệu...
        </Typography>
      </SectionCard>
    );
  }

  const maxApps = Math.max(...industries.map((i) => i.applications), 1);

  return (
    <SectionCard
      title={
        <Stack direction="row" spacing={1} alignItems="center">
          <Lightbulb color="warning" />
          <Box>
            <Typography variant="h5" fontWeight={700}>
              Ngành nghề nóng theo lượt ứng tuyển
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Dữ liệu 30 ngày gần nhất
            </Typography>
          </Box>
        </Stack>
      }
      sx={{ mb: 3 }}
    >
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
                      {formatNum(ind.jobs)} tin tuyển dụng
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
