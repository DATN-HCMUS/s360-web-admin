import { Box, Typography, Stack, Chip, Tooltip } from '@mui/material';
import { Psychology, CheckCircle, ErrorOutline } from '@mui/icons-material';
import { useAiStats } from 'shared/api/aiMatchingService';

const AiBackfillWidget = () => {
  const { data: stats } = useAiStats(false);

  return (
    <Box sx={{ p: 2.5, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1.5 }}>
        <Psychology color="primary" />
        <Box sx={{ flex: 1 }}>
          <Typography variant="subtitle2" fontWeight={700}>
            Gợi ý ứng viên thông minh
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Theo dõi trạng thái dữ liệu gợi ý AI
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
    </Box>
  );
};

export default AiBackfillWidget;
