import { Alert, Box, Card, Chip, CircularProgress, Grid, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import type { UseQueryResult } from '@tanstack/react-query';
import type { DataHealthMetric, DataHealthStatus, DataHealthSummary } from '../model/types';

const statusColor = (status: DataHealthStatus) => {
  const normalized = status.toLowerCase();
  if (normalized === 'healthy') return 'success';
  if (normalized === 'degraded') return 'warning';
  if (normalized === 'unhealthy') return 'error';
  return 'default';
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const formatValue = (value: DataHealthMetric['value'], t: any) => {
  if (value === null || value === undefined || value === '') return t('common.unknown', 'Không xác định');
  return value;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const getStatusLabel = (status: string, t: any) => {
  const norm = status.toLowerCase();
  if (norm === 'healthy') return t('admin.skills.statusHealthy', 'Khỏe mạnh');
  if (norm === 'degraded') return t('admin.skills.statusDegraded', 'Giảm hiệu năng');
  if (norm === 'unhealthy') return t('admin.skills.statusUnhealthy', 'Bị lỗi');
  return status.toUpperCase();
};

interface DataHealthPanelProps {
  query: UseQueryResult<DataHealthSummary, Error>;
}

export default function DataHealthPanel({ query }: DataHealthPanelProps) {
  const { t } = useTranslation();
  const { data, isLoading, isError, error } = query;

  if (isLoading) {
    return (
      <Card variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <CircularProgress size={22} />
          <Typography color="text.secondary">{t('admin.skills.healthLoading', 'Đang tải tổng quan tình trạng dữ liệu...')}</Typography>
        </Stack>
      </Card>
    );
  }

  if (isError) {
    return (
      <Alert severity="error" variant="outlined">
        {t('admin.skills.healthError', 'Không thể tải tổng quan tình trạng dữ liệu')}{error?.message ? `: ${error.message}` : '.'}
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
              {t('admin.skills.healthTitle', 'Tình trạng dữ liệu (Data Health)')}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {t('admin.skills.healthSubtitle', 'Độ sẵn sàng của PostgreSQL, Neo4j và Qdrant cho các thao tác kỹ năng.')}
            </Typography>
          </Box>
          <Stack direction="row" spacing={1} alignItems="center">
            <Chip label={getStatusLabel(status, t)} color={statusColor(status)} size="small" />
            {data?.checkedAt && (
              <Typography variant="caption" color="text.secondary">
                {t('admin.skills.healthChecked', 'Kiểm tra lúc {{time}}', { time: new Date(data.checkedAt).toLocaleString() })}
              </Typography>
            )}
          </Stack>
        </Stack>

        {isDegraded && (
          <Alert severity={status.toLowerCase() === 'unhealthy' ? 'error' : 'warning'} variant="outlined">
            {t('admin.skills.healthDegradedWarning', 'Dữ liệu đang ở trạng thái {{status}}. Thận trọng với các thay đổi quản lý kỹ năng cho đến khi đồng bộ hoàn tất.', { status: getStatusLabel(status, t) })}
          </Alert>
        )}

        <Grid container spacing={1.5}>
          {(data?.metrics ?? []).map((metric) => (
            <Grid key={metric.key} size={{ xs: 12, sm: 6, md: 3 }}>
              <Box sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2, height: '100%' }}>
                <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
                  {t(`admin.skills.metrics.${metric.key}`, metric.label)}
                </Typography>
                <Typography variant="h5" fontWeight={700}>
                  {formatValue(metric.value, t)}
                </Typography>
                {metric.expected !== undefined && metric.expected !== null && (
                  <Typography variant="caption" color="text.secondary">
                    {t('admin.skills.healthExpected', 'Dự kiến: {{expected}}', { expected: metric.expected })}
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
