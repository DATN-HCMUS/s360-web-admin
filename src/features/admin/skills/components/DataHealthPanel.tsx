import {
  Alert,
  Box,
  Card,
  Chip,
  CircularProgress,
  Grid,
  Stack,
  Typography
} from '@mui/material';
import type { UseQueryResult } from '@tanstack/react-query';
import type { DataHealthMetric, DataHealthStatus, DataHealthSummary } from '../model/types';

const statusColor = (status: DataHealthStatus) => {
  const normalized = status.toLowerCase();
  if (normalized === 'healthy') return 'success';
  if (normalized === 'degraded') return 'warning';
  if (normalized === 'unhealthy') return 'error';
  return 'default';
};

const formatValue = (value: DataHealthMetric['value']) => {
  if (value === null || value === undefined || value === '') return 'Unknown';
  return value;
};

interface DataHealthPanelProps {
  query: UseQueryResult<DataHealthSummary, Error>;
}

export default function DataHealthPanel({ query }: DataHealthPanelProps) {
  const { data, isLoading, isError, error } = query;

  if (isLoading) {
    return (
      <Card variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <CircularProgress size={22} />
          <Typography color="text.secondary">Loading data health summary...</Typography>
        </Stack>
      </Card>
    );
  }

  if (isError) {
    return (
      <Alert severity="error" variant="outlined">
        Unable to load data health summary{error?.message ? `: ${error.message}` : '.'}
      </Alert>
    );
  }

  const status = data?.status ?? 'unknown';
  const isDegraded = status.toLowerCase() !== 'healthy' && status.toLowerCase() !== 'unknown';

  return (
    <Card variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
      <Stack spacing={2.5}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="space-between">
          <Box>
            <Typography variant="h5" fontWeight={700}>
              Data Health
            </Typography>
            <Typography variant="body2" color="text.secondary">
              PostgreSQL, Neo4j, and Qdrant readiness for skill operations.
            </Typography>
          </Box>
          <Stack direction="row" spacing={1} alignItems="center">
            <Chip label={status.toUpperCase()} color={statusColor(status)} size="small" />
            {data?.checkedAt && (
              <Typography variant="caption" color="text.secondary">
                Checked {new Date(data.checkedAt).toLocaleString()}
              </Typography>
            )}
          </Stack>
        </Stack>

        {isDegraded && (
          <Alert severity={status.toLowerCase() === 'unhealthy' ? 'error' : 'warning'} variant="outlined">
            Data is {status}. Treat skill management changes cautiously until reconciliation is complete.
          </Alert>
        )}

        <Grid container spacing={1.5}>
          {(data?.metrics ?? []).map((metric) => (
            <Grid key={metric.key} size={{ xs: 12, sm: 6, md: 3 }}>
              <Box sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2, height: '100%' }}>
                <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
                  {metric.label}
                </Typography>
                <Typography variant="h5" fontWeight={700}>
                  {formatValue(metric.value)}
                </Typography>
                {metric.expected !== undefined && metric.expected !== null && (
                  <Typography variant="caption" color="text.secondary">
                    Expected {metric.expected}
                  </Typography>
                )}
              </Box>
            </Grid>
          ))}
        </Grid>

        {data?.issues.length ? (
          <Stack spacing={1}>
            {data.issues.map((issue) => (
              <Alert key={issue.key} severity={issue.severity === 'critical' ? 'error' : 'warning'} variant="outlined">
                <Typography variant="body2" fontWeight={600}>
                  {issue.label}
                </Typography>
                {issue.detail && <Typography variant="caption">{issue.detail}</Typography>}
              </Alert>
            ))}
          </Stack>
        ) : null}
      </Stack>
    </Card>
  );
}
