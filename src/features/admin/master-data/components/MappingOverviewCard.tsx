import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import SummaryMetricCard, { type SummaryMetricItem } from './SummaryMetricCard';

export interface CoverageMetric {
  label: ReactNode;
  value: number;
}

interface MappingOverviewCardProps {
  title: ReactNode;
  description: ReactNode;
  action?: ReactNode;
  summaryItems: SummaryMetricItem[];
  coverageItems: CoverageMetric[];
}

export default function MappingOverviewCard({
  title,
  description,
  action,
  summaryItems,
  coverageItems
}: MappingOverviewCardProps) {
  return (
    <Card variant="outlined" sx={{ p: 2.5, borderRadius: 4 }}>
      <Stack spacing={2.5}>
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={1}>
          <Box>
            <Typography variant="h5" fontWeight={700}>
              {title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {description}
            </Typography>
          </Box>
          {action ? <Box>{action}</Box> : null}
        </Stack>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' },
            gap: 1.5
          }}
        >
          {summaryItems.map((item, index) => (
            <SummaryMetricCard
              key={`${String(item.label)}-${index}`}
              label={item.label}
              value={item.value}
              helper={item.helper}
            />
          ))}
        </Box>

        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          {coverageItems.map((coverage, index) => (
            <Box key={`${String(coverage.label)}-${index}`} sx={{ flex: 1 }}>
              <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.75 }}>
                <Typography variant="caption" color="text.secondary">
                  {coverage.label}
                </Typography>
                <Typography variant="caption" fontWeight={700}>
                  {coverage.value}%
                </Typography>
              </Stack>
              <LinearProgress variant="determinate" value={coverage.value} sx={{ borderRadius: 999 }} />
            </Box>
          ))}
        </Stack>
      </Stack>
    </Card>
  );
}
