import { useState } from 'react';
import { Box, Stack, Typography, Chip, Alert, useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { PersonSearch, WarningAmber } from '@mui/icons-material';
import type { SourcingSearchResult } from '../model/types';
import { SourcingSearchForm } from '../components/SourcingSearchForm';
import { CandidateSourcingCard } from '../components/CandidateSourcingCard';

export default function HRSourcingPage() {
  const theme = useTheme();
  const [result, setResult] = useState<SourcingSearchResult | null>(null);

  return (
    <Box sx={{ maxWidth: 860, mx: 'auto', py: 3, px: { xs: 2, md: 0 } }}>
      {/* Header */}
      <Stack direction="row" alignItems="center" spacing={1.5} mb={3}>
        <Box sx={{ p: 1, borderRadius: 2, bgcolor: alpha(theme.palette.primary.main, 0.1) }}>
          <PersonSearch sx={{ fontSize: 24, color: theme.palette.primary.main }} />
        </Box>
        <Box>
          <Typography variant="h5" fontWeight={700}>
            Tìm ứng viên
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Tìm kiếm ứng viên phù hợp bằng AI hoặc từ khóa tự do
          </Typography>
        </Box>
      </Stack>

      {/* Search form */}
      <SourcingSearchForm onResult={setResult} />

      {/* Results */}
      {result && (
        <Box mt={3}>
          <Stack direction="row" alignItems="center" spacing={1.5} mb={2}>
            <Typography variant="subtitle1" fontWeight={700}>
              Kết quả tìm kiếm
            </Typography>
            <Chip
              label={`${result.candidates.length} ứng viên`}
              size="small"
              sx={{
                bgcolor: alpha(theme.palette.primary.main, 0.1),
                color: theme.palette.primary.main,
                fontWeight: 700,
                fontSize: '0.72rem',
                height: 22
              }}
            />
            {result.searchType === 'JOB_BASED' && (
              <Chip
                label="AI ranking"
                size="small"
                sx={{
                  bgcolor: alpha(theme.palette.success.main, 0.08),
                  color: theme.palette.success.main,
                  fontSize: '0.68rem',
                  height: 20
                }}
              />
            )}
          </Stack>

          {result.contextWarning === 'job_closed' && (
            <Alert severity="warning" icon={<WarningAmber fontSize="small" />} sx={{ mb: 2, borderRadius: 1.5 }}>
              Vị trí tuyển dụng này đã đóng. Kết quả vẫn được hiển thị để tham khảo.
            </Alert>
          )}

          {result.candidates.length === 0 ? (
            <Box
              sx={{
                textAlign: 'center',
                py: 8,
                borderRadius: 2.5,
                border: '1.5px dashed',
                borderColor: 'divider',
                bgcolor: (theme) => alpha(theme.palette.grey[500], 0.04)
              }}
            >
              <PersonSearch sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
              <Typography variant="subtitle1" fontWeight={600} color="text.secondary">
                Không tìm thấy ứng viên phù hợp
              </Typography>
              <Typography variant="body2" color="text.disabled" mt={0.5}>
                Thử thay đổi từ khóa hoặc chọn vị trí tuyển dụng khác
              </Typography>
            </Box>
          ) : (
            <Stack spacing={1.5}>
              {result.candidates.map((c) => (
                <CandidateSourcingCard key={c.userId} candidate={c} />
              ))}
            </Stack>
          )}
        </Box>
      )}
    </Box>
  );
}
