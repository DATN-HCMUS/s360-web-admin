import { Box, Chip, LinearProgress, Stack, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { ArrowUpward, Lightbulb } from '@mui/icons-material';
import SectionCard from 'shared/ui/components/SectionCard';
import { HOT_INDUSTRIES } from '../constants/dashboardData';

const formatNum = (n: number) => new Intl.NumberFormat('vi-VN').format(n);
const maxApps = Math.max(...HOT_INDUSTRIES.map((i) => i.applications));

export default function AdminHotIndustriesSection() {
  const theme = useTheme();

  return (
    <SectionCard
      title={
        <Stack direction="row" spacing={1} alignItems="center">
          <Lightbulb color="warning" />
          <Box>
            <Typography variant="h5" fontWeight={700}>Ngành nghề nóng theo lượt ứng tuyển</Typography>
            <Typography variant="caption" color="text.secondary">Dữ liệu 30 ngày gần nhất • Tháng 5/2025</Typography>
          </Box>
        </Stack>
      }
      sx={{ mb: 3 }}
    >
      <Stack spacing={2} sx={{ pt: 1 }}>
        {HOT_INDUSTRIES.map((ind, idx) => {
          const pct = Math.round((ind.applications / maxApps) * 100);
          const colors = [
            theme.palette.primary.main,
            theme.palette.success.main,
            theme.palette.info.main,
            theme.palette.warning.main,
            theme.palette.secondary.main,
            theme.palette.error.main,
          ];
          const color = colors[idx % colors.length];
          return (
            <Box key={ind.name}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Box
                    sx={{
                      width: 28, height: 28, borderRadius: 1.5,
                      bgcolor: alpha(color, 0.15), color,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.7rem', fontWeight: 700,
                    }}
                  >
                    {idx + 1}
                  </Box>
                  <Box>
                    <Typography variant="body2" fontWeight={600}>{ind.name}</Typography>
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
                    icon={<ArrowUpward sx={{ fontSize: '11px !important' }} />}
                    label={`+${ind.growth}%`}
                    color="success"
                    variant="outlined"
                    sx={{ height: 20, fontSize: '0.65rem', '& .MuiChip-label': { px: 0.5 } }}
                  />
                </Stack>
              </Stack>
              <LinearProgress
                variant="determinate"
                value={pct}
                sx={{
                  height: 8, borderRadius: 4,
                  bgcolor: alpha(color, 0.1),
                  '& .MuiLinearProgress-bar': { bgcolor: color, borderRadius: 4 },
                }}
              />
            </Box>
          );
        })}
      </Stack>
    </SectionCard>
  );
}
