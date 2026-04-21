import { useState } from 'react';
import { Box, Button, Typography, Stack, Chip, CircularProgress, Alert, LinearProgress, Tooltip } from '@mui/material';
import { Psychology, CheckCircle, ErrorOutline } from '@mui/icons-material';
import apiClient from 'shared/api/client';
import type { ApiResponse } from 'shared/types/common';
import { useAiStats, useBackfill, useQueueStats, type QueueStats } from 'shared/api/aiMatchingService';

/**
 * Widget cho phép HR trigger backfill AI index và theo dõi tiến trình.
 * Progress dựa trên Bull queue counts (completed/total) và không phụ thuộc Qdrant delta.
 */
const AiBackfillWidget = () => {
  const [polling, setPolling] = useState(false);
  const [totalQueued, setTotalQueued] = useState<number | null>(null);
  // baseline = cumulative completed count BEFORE this backfill run starts
  const [completedBaseline, setCompletedBaseline] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const { data: stats } = useAiStats(false); // fetch once on mount
  const { data: queueStats } = useQueueStats(polling);
  const { mutate: triggerBackfill, isPending } = useBackfill();

  const handleBackfill = async () => {
    setError(null);
    setTotalQueued(null);
    // snapshot current cumulative completed count as baseline before queuing
    try {
      const res = await apiClient.get<ApiResponse<QueueStats>>('/admin/ai/queue-stats');
      setCompletedBaseline(res.data.data?.completed ?? 0);
    } catch {
      setCompletedBaseline(0);
    }
    triggerBackfill('all', {
      onSuccess: (result) => {
        const total = result.jobs_queued + result.candidates_queued;
        setTotalQueued(total);
        setPolling(true);
        setTimeout(() => setPolling(false), 120_000);
      },
      onError: (err: unknown) => {
        const msg = err instanceof Error ? err.message : 'Cập nhật thất bại, vui lòng thử lại';
        setError(msg);
      }
    });
  };

  // delta = only items completed in THIS run
  const completedDelta = queueStats ? Math.max(0, queueStats.completed - completedBaseline) : 0;
  const failedDelta = queueStats ? Math.max(0, queueStats.failed - completedBaseline) : 0;
  const indexProgress = totalQueued && totalQueued > 0 ? Math.min(100, Math.round((completedDelta / totalQueued) * 100)) : null;

  // auto-stop polling when this run's items are all done
  if (polling && queueStats && totalQueued) {
    if (completedDelta + failedDelta >= totalQueued) {
      setPolling(false);
    }
  }

  return (
    <Box sx={{ p: 2.5, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1.5 }}>
        <Psychology color="primary" />
        <Box sx={{ flex: 1 }}>
          <Typography variant="subtitle2" fontWeight={700}>
            Gợi ý ứng viên thông minh
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Cập nhật dữ liệu để AI gợi ý ứng viên phù hợp hơn
          </Typography>
        </Box>

        {/* Current stats chips */}
        {stats && (
          <Stack direction="row" spacing={0.5}>
            <Chip label={`${stats.jobs_indexed} tin tuyển dụng`} size="small" variant="outlined" color="primary" />
            <Chip label={`${stats.candidates_indexed} ứng viên`} size="small" variant="outlined" color="success" />
            <Tooltip title={stats.qdrant === 'connected' ? 'Hệ thống gợi ý đang hoạt động' : 'Hệ thống gợi ý không hoạt động'}>
              <Chip
                icon={
                  stats.qdrant === 'connected' ? (
                    <CheckCircle sx={{ fontSize: '12px !important' }} />
                  ) : (
                    <ErrorOutline sx={{ fontSize: '12px !important' }} />
                  )
                }
                label={stats.qdrant === 'connected' ? 'Hoạt động' : 'Lỗi kết nối'}
                size="small"
                color={stats.qdrant === 'connected' ? 'success' : 'error'}
              />
            </Tooltip>
          </Stack>
        )}
      </Stack>

      {/* Progress bar while indexing - driven by Bull queue completed count */}
      {polling && totalQueued && (
        <Box sx={{ mb: 1.5 }}>
          <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
            <Typography variant="caption" color="text.secondary">
              Đang cập nhật... {completedDelta} / {totalQueued}
              {failedDelta > 0 ? ` (${failedDelta} thất bại)` : ''}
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
          Đã cập nhật xong {completedDelta} / {totalQueued} hồ sơ. AI sẽ gợi ý chính xác hơn.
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
        {isPending ? 'Đang xử lý...' : polling ? 'Đang cập nhật...' : 'Cập nhật gợi ý AI'}
      </Button>
    </Box>
  );
};

export default AiBackfillWidget;
