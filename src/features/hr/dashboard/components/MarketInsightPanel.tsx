import { useMemo, useState } from 'react';
import {
  Box,
  Chip,
  FormControl,
  InputLabel,
  LinearProgress,
  MenuItem,
  Paper,
  Select,
  Stack,
  Typography
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { ArrowUpward, Lightbulb, TrendingUp } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { HOT_ROLES_BY_INDUSTRY, MARKET_INDUSTRIES } from '../model/dashboardConstants';

const MarketInsightPanel = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const [selectedIndustry, setSelectedIndustry] = useState<keyof typeof HOT_ROLES_BY_INDUSTRY>('Công nghệ thông tin');

  const rolesByIndustry = useMemo(
    () => HOT_ROLES_BY_INDUSTRY[selectedIndustry] ?? HOT_ROLES_BY_INDUSTRY['Công nghệ thông tin'],
    [selectedIndustry]
  );

  return (
    <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', mt: 3 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 3 }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box sx={{ p: 1, borderRadius: 2, bgcolor: alpha(theme.palette.warning.main, 0.14), color: 'warning.main', display: 'inline-flex' }}>
            <Lightbulb fontSize="small" />
          </Box>
          <Box>
            <Typography variant="h5" fontWeight={700}>{t('hr.dashboard.market.title', 'Thị trường tuyển dụng đang nóng')}</Typography>
            <Typography variant="caption" color="text.secondary">{t('hr.dashboard.market.subtitle', 'Dữ liệu toàn nền tảng • Tháng 5/2025')}</Typography>
          </Box>
        </Stack>
        <Chip
          size="small"
          icon={<TrendingUp sx={{ fontSize: '14px !important' }} />}
          label={t('hr.dashboard.market.monthlyUpdate', 'Cập nhật hằng tháng')}
          variant="outlined"
          sx={{ height: 24, fontSize: '0.7rem' }}
        />
      </Stack>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
        <Box sx={{ flex: 7 }}>
          <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2, fontWeight: 500 }}>{t('hr.dashboard.market.topIndustries', 'Top ngành nghề theo lượt ứng tuyển')}</Typography>
          <Stack spacing={2.5}>
            {MARKET_INDUSTRIES.map((ind, idx) => {
              const maxVal = MARKET_INDUSTRIES[0].applications;
              const pct = Math.round((ind.applications / maxVal) * 100);
              const colors = [theme.palette.primary.main, theme.palette.success.main, theme.palette.info.main, theme.palette.warning.main, theme.palette.secondary.main];
              const color = colors[idx % colors.length];
              return (
                <Box key={ind.name}>
                  <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.75 }}>
                    <Typography variant="body2" fontWeight={600}>{ind.name}</Typography>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography variant="body2" fontWeight={700} sx={{ color }}>{t('hr.dashboard.market.applications', '{{count}} đơn', { count: ind.applications })}</Typography>
                      <Chip
                        size="small"
                        icon={<ArrowUpward sx={{ fontSize: '10px !important' }} />}
                        label={'+' + ind.growth + '%'}
                        color="success" variant="outlined"
                        sx={{ height: 18, fontSize: '0.6rem', '& .MuiChip-label': { px: 0.5 } }}
                      />
                    </Stack>
                  </Stack>
                  <LinearProgress
                    variant="determinate" value={pct}
                    sx={{ height: 9, borderRadius: 4, bgcolor: alpha(color, 0.12), '& .MuiLinearProgress-bar': { bgcolor: color, borderRadius: 4 } }}
                  />
                </Box>
              );
            })}
          </Stack>
        </Box>

        <Box sx={{ flex: 5 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1} sx={{ mb: 2 }}>
            <Typography variant="subtitle2" color="text.secondary" fontWeight={500}>{t('hr.dashboard.market.topRolesByIndustry', 'Vai trò hot nhất theo ngành')}</Typography>
            <FormControl size="small" sx={{ minWidth: 180 }}>
              <InputLabel id="hr-industry-select-label">{t('hr.dashboard.market.industry', 'Ngành')}</InputLabel>
              <Select
                labelId="hr-industry-select-label"
                value={selectedIndustry}
                label={t('hr.dashboard.market.industry', 'Ngành')}
                onChange={(event) => setSelectedIndustry(event.target.value as keyof typeof HOT_ROLES_BY_INDUSTRY)}
              >
                {MARKET_INDUSTRIES.map((industry) => (
                  <MenuItem key={industry.name} value={industry.name}>{industry.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
          <Stack spacing={1.75}>
            {rolesByIndustry.map((item) => (
              <Box key={item.role}>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                  <Typography variant="caption" fontWeight={500}>{item.role}</Typography>
                  <Typography variant="caption" fontWeight={700} color="primary.main">{item.pct}%</Typography>
                </Stack>
                <LinearProgress
                  variant="determinate" value={item.pct}
                  sx={{ height: 7, borderRadius: 4, bgcolor: alpha(theme.palette.primary.main, 0.1), '& .MuiLinearProgress-bar': { bgcolor: theme.palette.primary.main, borderRadius: 4 } }}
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
