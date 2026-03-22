import { useState } from 'react';
import { Box, Button, Typography, Stack, Chip, CircularProgress, Alert, LinearProgress, Tooltip } from '@mui/material';
import { Psychology, Refresh, CheckCircle, ErrorOutline } from '@mui/icons-material';
import { useAiStats, useBackfill } from 'shared/api/aiMatchingService';

/**
 * Widget cho phép HR trigger backfill AI index và theo dõi tiến trình
 * qua polling GET /admin/ai/stats (3s interval).
 */
const AiBackfillWidget = () => {
  // polling chỉ bật sau khi backfill hoàn thành
  const [polling, setPolling] = useState(false);
  const [queued, setQueued] = useState<{ jobs: number; candidates: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { data: stats, isFetching: statsFetching } = useAiStats(polling);
  const { mutate: triggerBackfill, isPending } = useBackfill();

  const handleBackfill = () => {
    setError(null);
    setQueued(null);
    triggerBackfill('all', {
      onSuccess: (result) => {
        setQueued({ jobs: result.jobs_queued, candidates: result.candidates_queued });
        setPolling(true);
        // dừng polling sau 60s
        setTimeout(() => setPolling(false), 60_000);
      },
      onError: (err: unknown) => {
        const msg = err instanceof Error ? err.message : 'Backfill thất bại';
        setError(msg);
      }
    });
  };

  const indexProgress =
    queued && stats
      ? Math.min(100, Math.round(((stats.jobs_indexed + stats.candidates_indexed) / (queued.jobs + queued.candidates)) * 100))
      : null;

  return (
    <Box sx={{ p: 2.5, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1.5 }}>
        <Psychology color="primary" />
        <Box sx={{ flex: 1 }}>
          <Typography variant="subtitle2" fontWeight={700}>
            AI Index
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Đồng bộ dữ liệu vào vector database
          </Typography>
        </Box>

        {/* Current stats chips */}
        {stats && (
          <Stack direction="row" spacing={0.5}>
            <Chip label={`${stats.jobs_indexed} jobs`} size="small" variant="outlined" color="primary" />
            <Chip label={`${stats.candidates_indexed} candidates`} size="small" variant="outlined" color="success" />
            <Tooltip title={`Qdrant: ${stats.qdrant}`}>
              <Chip
                icon={
                  stats.qdrant === 'connected' ? (
                    <CheckCircle sx={{ fontSize: '12px !important' }} />
                  ) : (
                    <ErrorOutline sx={{ fontSize: '12px !important' }} />
                  )
                }
                label={stats.status}
                size="small"
                color={stats.qdrant === 'connected' ? 'success' : 'error'}
              />
            </Tooltip>
          </Stack>
        )}

        {/* Refresh stats button (nếu chưa có polling) */}
        {!polling && !isPending && (
          <Tooltip title="Làm mới thống kê">
            <Button
              size="small"
              startIcon={statsFetching ? <CircularProgress size={12} /> : <Refresh />}
              onClick={() => setPolling(true)}
              sx={{ minWidth: 0 }}
            >
              {!stats ? 'Kiểm tra' : ''}
            </Button>
          </Tooltip>
        )}
      </Stack>

      {/* Progress bar while indexing */}
      {polling && queued && (
        <Box sx={{ mb: 1.5 }}>
          <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
            <Typography variant="caption" color="text.secondary">
              Đang index… {stats ? `${stats.jobs_indexed + stats.candidates_indexed} / ${queued.jobs + queued.candidates}` : ''}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {indexProgress !== null ? `${indexProgress}%` : ''}
            </Typography>
          </Stack>
          <LinearProgress variant={indexProgress !== null ? 'determinate' : 'indeterminate'} value={indexProgress ?? undefined} />
        </Box>
      )}

      {/* Result after backfill */}
      {queued && !polling && (
        <Alert severity="success" sx={{ mb: 1.5, py: 0.5 }}>
          Đã queue {queued.jobs} jobs + {queued.candidates} candidates vào index.
        </Alert>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 1.5, py: 0.5 }}>
          {error}
        </Alert>
      )}

      <Button
        variant="contained"
        size="small"
        startIcon={isPending ? <CircularProgress size={14} color="inherit" /> : <Psychology />}
        onClick={handleBackfill}
        disabled={isPending || polling}
        fullWidth
      >
        {isPending ? 'Đang queue...' : polling ? 'Đang index...' : 'Backfill AI Index'}
      </Button>
    </Box>
  );
};

export default AiBackfillWidget;
