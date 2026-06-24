import { useMemo, useState } from 'react';
import { Box, Chip, FormControl, InputLabel, LinearProgress, MenuItem, Paper, Select, Skeleton, Stack, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { ArrowDownward, ArrowUpward, Lightbulb, TrendingUp } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { useMarketInsights } from '../hooks/useMarketInsights';
import type { MarketIndustryItem, HotRoleItem } from '../hooks/useMarketInsights';

const MarketInsightPanel = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const { data: marketInsights, isLoading } = useMarketInsights();

  const marketIndustries = useMemo(() => marketInsights?.industries ?? [], [marketInsights]);
  const hotRolesByIndustry = useMemo(() => marketInsights?.hotRolesByIndustry ?? {}, [marketInsights]);

  const firstIndustryId = marketIndustries[0]?.id ?? '';
  const [selectedIndustryId, setSelectedIndustryId] = useState<string>('');

  const actualIndustryId = useMemo(() => {
    if (selectedIndustryId && hotRolesByIndustry[selectedIndustryId]) return selectedIndustryId;
    if (hotRolesByIndustry[firstIndustryId]) return firstIndustryId;
    return '';
  }, [selectedIndustryId, firstIndustryId, hotRolesByIndustry]);

  const rolesByIndustry: HotRoleItem[] = useMemo(
    () => (actualIndustryId ? (hotRolesByIndustry[actualIndustryId] ?? []) : []),
    [actualIndustryId, hotRolesByIndustry]
  );

  const industryOptions = useMemo(
    () =>
      marketIndustries.map((ind: MarketIndustryItem) => ({
        id: ind.id,
        name: ind.name
      })),
    [marketIndustries]
  );

  if (isLoading) {
    return (
      <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', mt: 3 }}>
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 3 }}>
          <Skeleton variant="rounded" width={40} height={40} />
          <Skeleton variant="text" width={300} height={32} />
        </Stack>
        <Skeleton variant="rounded" height={200} />
      </Paper>
    );
  }

  const maxApplications = Math.max(...marketIndustries.map((i: MarketIndustryItem) => i.applications), 1);

  return (
    <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', mt: 3 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 3 }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box
            sx={{ p: 1, borderRadius: 2, bgcolor: alpha(theme.palette.warning.main, 0.14), color: 'warning.main', display: 'inline-flex' }}
          >
            <Lightbulb fontSize="small" />
          </Box>
          <Box>
            <Typography variant="h5" fontWeight={700}>
              Thị trường tuyển dụng đang nóng
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Dữ liệu toàn nền tảng • Cập nhật thời gian thực
            </Typography>
          </Box>
        </Stack>
        <Chip
          size="small"
          icon={<TrendingUp sx={{ fontSize: '14px !important' }} />}
          label={t('fields.monthlyUpdate')}
          variant="outlined"
          sx={{ height: 24, fontSize: '0.7rem' }}
        />
      </Stack>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
        <Box sx={{ flex: 7 }}>
          <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2, fontWeight: 500 }}>
            Top ngành nghề theo lượt ứng tuyển
          </Typography>
          <Stack spacing={2.5}>
            {marketIndustries.map((ind: MarketIndustryItem, idx: number) => {
              const pct = Math.round((ind.applications / maxApplications) * 100);
              const colors = [
                theme.palette.primary.main,
                theme.palette.success.main,
                theme.palette.info.main,
                theme.palette.warning.main,
                theme.palette.secondary.main
              ];
              const color = colors[idx % colors.length];
              return (
                <Box key={ind.id}>
                  <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.75 }}>
                    <Typography variant="body2" fontWeight={600}>
                      {ind.name}
                    </Typography>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography variant="body2" fontWeight={700} sx={{ color }}>{`${ind.applications} đơn`}</Typography>
                      <Chip
                        size="small"
                        icon={
                          ind.growth >= 0 ? (
                            <ArrowUpward sx={{ fontSize: '10px !important' }} />
                          ) : (
                            <ArrowDownward sx={{ fontSize: '10px !important' }} />
                          )
                        }
                        label={`${ind.growth >= 0 ? '+' : ''}${ind.growth}%`}
                        color={ind.growth >= 0 ? 'success' : 'error'}
                        variant="outlined"
                        sx={{ height: 18, fontSize: '0.6rem', '& .MuiChip-label': { px: 0.5 } }}
                      />
                    </Stack>
                  </Stack>
                  <LinearProgress
                    variant="determinate"
                    value={pct}
                    sx={{
                      height: 9,
                      borderRadius: 4,
                      bgcolor: alpha(color, 0.12),
                      '& .MuiLinearProgress-bar': { bgcolor: color, borderRadius: 4 }
                    }}
                  />
                </Box>
              );
            })}
            {marketIndustries.length === 0 && (
              <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
                Chưa có dữ liệu thị trường
              </Typography>
            )}
          </Stack>
        </Box>

        <Box sx={{ flex: 5 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1} sx={{ mb: 2 }}>
            <Typography variant="subtitle2" color="text.secondary" fontWeight={500}>
              Vai trò hot nhất theo ngành
            </Typography>
            <FormControl size="small" sx={{ minWidth: 180 }}>
              <InputLabel id="hr-industry-select-label">Ngành</InputLabel>
              <Select
                labelId="hr-industry-select-label"
                value={actualIndustryId}
                label={t('market.industry')}
                onChange={(event) => setSelectedIndustryId(event.target.value)}
              >
                {industryOptions.map((ind) => (
                  <MenuItem key={ind.id} value={ind.id}>
                    {ind.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
          <Stack spacing={1.75}>
            {rolesByIndustry.map((item: HotRoleItem) => (
              <Box key={item.id}>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                  <Typography variant="caption" fontWeight={500}>
                    {item.name}
                  </Typography>
                  <Typography variant="caption" fontWeight={700} color="primary.main">
                    {item.pct}%
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={item.pct}
                  sx={{
                    height: 7,
                    borderRadius: 4,
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    '& .MuiLinearProgress-bar': { bgcolor: theme.palette.primary.main, borderRadius: 4 }
                  }}
                />
              </Box>
            ))}
          </Stack>
        </Box>
      </Stack>
    </Paper>
  );
};

export default MarketInsightPanel;
