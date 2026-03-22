import { useState } from 'react';
import { Box, Button, Typography, Stack, Chip, CircularProgress, Alert, LinearProgress, Tooltip } from '@mui/material';
import { Psychology, CheckCircle, ErrorOutline } from '@mui/icons-material';
import { useAiStats, useBackfill, useQueueStats } from 'shared/api/aiMatchingService';

/**
 * Widget cho phép HR trigger backfill AI index và theo dõi tiến trình.
 * Progress dựa trên Bull queue counts (completed/total) — không phụ thuộc Qdrant delta.
 */
const AiBackfillWidget = () => {
  const [polling, setPolling] = useState(false);
  const [totalQueued, setTotalQueued] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { data: stats } = useAiStats(false); // fetch once on mount, no polling
  // poll Bull queue counts during backfill — tracks actual processing progress
  const { data: queueStats } = useQueueStats(polling);
  const { mutate: triggerBackfill, isPending } = useBackfill();

  const handleBackfill = () => {
    setError(null);
    setTotalQueued(null);
    triggerBackfill('all', {
      onSuccess: (result) => {
        const total = result.jobs_queued + result.candidates_queued;
        setTotalQueued(total);
        setPolling(true);
        // auto-stop polling once queue drains or after 120s timeout
        setTimeout(() => setPolling(false), 120_000);
      },
      onError: (err: unknown) => {
        const msg = err instanceof Error ? err.message : 'Backfill thất bại';
        setError(msg);
      }
    });
  };

  // progress = completed / totalQueued (Bull counts, not Qdrant delta)
  const completed = queueStats ? queueStats.completed : 0;
  const indexProgress = totalQueued && totalQueued > 0 ? Math.min(100, Math.round((completed / totalQueued) * 100)) : null;

  // auto-stop polling when all jobs completed or failed
  if (polling && queueStats && totalQueued) {
    const done = queueStats.completed + queueStats.failed;
    if (done >= totalQueued) {
      setPolling(false);
    }
  }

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
                label={stats.qdrant === 'connected' ? 'connected' : 'offline'}
                size="small"
                color={stats.qdrant === 'connected' ? 'success' : 'error'}
              />
            </Tooltip>
          </Stack>
        )}
      </Stack>

      {/* Progress bar while indexing — driven by Bull queue completed count */}
      {polling && totalQueued && (
        <Box sx={{ mb: 1.5 }}>
          <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
            <Typography variant="caption" color="text.secondary">
              Đang index… {completed} / {totalQueued}
              {queueStats?.failed ? ` (${queueStats.failed} lỗi)` : ''}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {indexProgress !== null ? `${indexProgress}%` : ''}
            </Typography>
          </Stack>
          <LinearProgress variant={indexProgress !== null ? 'determinate' : 'indeterminate'} value={indexProgress ?? undefined} />
        </Box>
      )}

      {/* Result after backfill */}
      {totalQueued && !polling && (
        <Alert severity="success" sx={{ mb: 1.5, py: 0.5 }}>
          Đã hoàn thành index {completed} / {totalQueued} items.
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
