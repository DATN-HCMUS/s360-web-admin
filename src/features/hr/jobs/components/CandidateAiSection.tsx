import { Box, Chip, LinearProgress, Stack, Typography } from '@mui/material';
import { useTheme, alpha } from '@mui/material/styles';
import { CheckCircleOutline, HighlightOff, HelpOutline, Psychology as PsychologyIcon } from '@mui/icons-material';
import type { CandidateItem } from '../model/types';

const RECOMMENDATION_LABELS: Record<string, string> = {
  strong_match: 'Rất phù hợp với vị trí',
  partial_match: 'Phù hợp một phần, cần xem xét thêm',
  weak_match: 'Ít phù hợp với yêu cầu',
  no_match: 'Chưa phù hợp với vị trí'
};

interface CandidateAiSectionProps {
  candidate: CandidateItem;
  onRetryAi?: (applicationId: string) => void;
  isRetryingAi?: boolean;
}

export default function CandidateAiSection({ candidate, onRetryAi, isRetryingAi }: CandidateAiSectionProps) {
  const theme = useTheme();

  if (!candidate.aiStatus) return null;

  const fb = candidate.aiFeedback;
  const notAssessable = candidate.aiStatus === 'SUCCESS' && fb?.assessable === false;
  const displayScore =
    candidate.aiMatchScore != null ? Math.round(candidate.aiMatchScore >= 1 ? candidate.aiMatchScore : candidate.aiMatchScore * 100) : null;

  return (
    <Box>
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1.5}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <PsychologyIcon sx={{ fontSize: 18, color: 'primary.main' }} />
          <Typography variant="subtitle2" fontWeight={700}>
            Phân tích AI
          </Typography>
        </Stack>
        {/* <AiScoreChip
          score={candidate.aiMatchScore}
          aiStatus={candidate.aiStatus}
          assessable={fb?.assessable}
          onRetry={candidate.aiStatus === 'FAILED' && onRetryAi ? () => onRetryAi(candidate.applicationId) : undefined}
          retrying={isRetryingAi}
        /> */}
      </Stack>

      {notAssessable && (
        <Box
          sx={{
            p: 1.25,
            borderRadius: 1.5,
            bgcolor: alpha(theme.palette.text.disabled, 0.06),
            border: `1px solid ${alpha(theme.palette.divider, 0.6)}`
          }}
        >
          <Stack direction="row" alignItems="center" spacing={0.75} mb={0.25}>
            <HelpOutline sx={{ fontSize: 15, color: 'text.secondary' }} />
            <Typography variant="caption" color="text.secondary" fontWeight={600}>
              Chưa thể đánh giá
            </Typography>
          </Stack>
          <Typography variant="body2" fontSize="0.8rem" color="text.secondary">
            Vị trí này chưa có khung kỹ năng nên AI chưa thể chấm điểm. Đây không phải là kết quả loại ứng viên.
          </Typography>
        </Box>
      )}

      {candidate.aiStatus === 'SUCCESS' && fb && !notAssessable && (
        <Stack spacing={1.5}>
          {displayScore != null && (
            <Box>
              <Stack direction="row" justifyContent="space-between" mb={0.5}>
                <Typography variant="caption" color="text.secondary">
                  Điểm phù hợp
                </Typography>
                <Typography variant="caption" fontWeight={700}>
                  {displayScore}%
                </Typography>
              </Stack>
              <LinearProgress
                variant="determinate"
                value={displayScore}
                color={displayScore >= 75 ? 'success' : displayScore >= 50 ? 'warning' : 'error'}
                sx={{ borderRadius: 4, height: 6 }}
              />
            </Box>
          )}

          {(fb.matched_skills?.length ?? 0) > 0 && (
            <Box>
              <Stack direction="row" alignItems="center" spacing={0.5} mb={0.75}>
                <CheckCircleOutline sx={{ fontSize: 14, color: 'success.main' }} />
                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                  Kỹ năng phù hợp
                </Typography>
              </Stack>
              <Stack direction="row" spacing={0.5} useFlexGap flexWrap="wrap">
                {fb.matched_skills!.map((s) => (
                  <Chip
                    key={s}
                    label={s}
                    size="small"
                    sx={{
                      bgcolor: alpha(theme.palette.success.main, 0.08),
                      color: theme.palette.success.main,
                      fontSize: '0.68rem',
                      height: 20
                    }}
                  />
                ))}
              </Stack>
            </Box>
          )}

          {(fb.missing_skills?.length ?? 0) > 0 && (
            <Box>
              <Stack direction="row" alignItems="center" spacing={0.5} mb={0.75}>
                <HighlightOff sx={{ fontSize: 14, color: 'error.main' }} />
                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                  Kỹ năng còn thiếu
                </Typography>
              </Stack>
              <Stack direction="row" spacing={0.5} useFlexGap flexWrap="wrap">
                {fb.missing_skills!.map((s) => (
                  <Chip
                    key={s}
                    label={s}
                    size="small"
                    sx={{
                      bgcolor: alpha(theme.palette.error.main, 0.08),
                      color: theme.palette.error.main,
                      fontSize: '0.68rem',
                      height: 20
                    }}
                  />
                ))}
              </Stack>
            </Box>
          )}

          {fb.recommendation && (
            <Box
              sx={{
                p: 1.25,
                borderRadius: 1.5,
                bgcolor: alpha(theme.palette.primary.main, 0.05),
                border: `1px solid ${alpha(theme.palette.primary.main, 0.15)}`
              }}
            >
              <Typography variant="caption" color="text.secondary" fontWeight={600} display="block" mb={0.25}>
                Nhận xét
              </Typography>
              <Typography variant="body2" fontSize="0.8rem">
                {RECOMMENDATION_LABELS[fb.recommendation] ?? fb.recommendation}
              </Typography>
            </Box>
          )}
        </Stack>
      )}

      {candidate.aiStatus === 'PROCESSING' && (
        <Typography variant="body2" color="text.secondary" fontSize="0.8rem">
          AI đang phân tích hồ sơ...
        </Typography>
      )}
      {candidate.aiStatus === 'FAILED' && (
        <Typography variant="body2" color="text.secondary" fontSize="0.8rem">
          Chấm điểm thất bại.{' '}
          {onRetryAi && (
            <Box
              component="span"
              sx={{ color: 'primary.main', cursor: 'pointer', fontWeight: 600 }}
              onClick={() => onRetryAi(candidate.applicationId)}
            >
              Retry
            </Box>
          )}
        </Typography>
      )}
    </Box>
  );
}
