import { Chip, CircularProgress, Tooltip, useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { Psychology, WarningAmber, HourglassEmpty, HelpOutline } from '@mui/icons-material';
import type { AiScoringStatus } from '../model/types';
import { useTranslation } from 'react-i18next';

interface AiScoreChipProps {
  score: number | null;
  aiStatus: AiScoringStatus | null;
  /** false when the job has no skill graph: the candidate can't be scored (not a 0% rejection) */
  assessable?: boolean;
  /** Show retry button inline */
  onRetry?: () => void;
  retrying?: boolean;
}

/** Resolves chip color from score 0-100 */
const scoreColor = (score: number): { color: string; bg: string } => {
  if (score >= 75) return { color: '#16a34a', bg: '#dcfce7' };
  if (score >= 50) return { color: '#d97706', bg: '#fef3c7' };
  return { color: '#dc2626', bg: '#fee2e2' };
};

export const AiScoreChip = ({ score, aiStatus, assessable, onRetry, retrying }: AiScoreChipProps) => {
  const { t } = useTranslation();
  const theme = useTheme();

  // Job has no skill graph → scoring ran but the role isn't assessable. A 0 here
  // means "cannot evaluate", NOT "poor candidate" — show a neutral state.
  if (aiStatus === 'SUCCESS' && assessable === false) {
    return (
      <Tooltip title="Vị trí chưa có khung kỹ năng nên AI chưa thể chấm điểm ứng viên này">
        <Chip
          size="small"
          icon={<HelpOutline sx={{ fontSize: '14px !important' }} />}
          label="Chưa đánh giá được"
          sx={{
            bgcolor: alpha(theme.palette.text.disabled, 0.12),
            color: theme.palette.text.secondary,
            fontWeight: 600,
            fontSize: '0.7rem',
            height: 22
          }}
        />
      </Tooltip>
    );
  }

  if (aiStatus === 'PROCESSING' || (aiStatus === 'PENDING' && score == null)) {
    return (
      <Chip
        size="small"
        icon={<HourglassEmpty sx={{ fontSize: '14px !important' }} />}
        label={t('fields.processing')}
        sx={{
          bgcolor: alpha(theme.palette.primary.main, 0.1),
          color: theme.palette.primary.main,
          fontWeight: 600,
          fontSize: '0.7rem',
          height: 22
        }}
      />
    );
  }

  if (aiStatus === 'FAILED') {
    return (
      <Tooltip title={onRetry ? 'Thử chấm điểm AI lại' : 'Chấm điểm AI thất bại'}>
        <Chip
          size="small"
          icon={
            retrying ? (
              <CircularProgress size={10} sx={{ color: theme.palette.warning.main }} />
            ) : (
              <WarningAmber sx={{ fontSize: '14px !important' }} />
            )
          }
          label={retrying ? 'Đang thử lại...' : 'Thất bại'}
          onClick={onRetry}
          clickable={Boolean(onRetry) && !retrying}
          sx={{
            bgcolor: alpha(theme.palette.warning.main, 0.1),
            color: theme.palette.warning.dark,
            fontWeight: 600,
            fontSize: '0.7rem',
            height: 22,
            cursor: onRetry ? 'pointer' : 'default'
          }}
        />
      </Tooltip>
    );
  }

  if (aiStatus === 'SUCCESS' && score != null) {
    // Normalize: backend may return 0-1 or 0-100; use >= 1 boundary so score=1.0 → 100%
    const displayScore = Math.round(score >= 1 ? score : score * 100);
    const { color, bg } = scoreColor(displayScore);
    return (
      <Chip
        size="small"
        icon={<Psychology sx={{ fontSize: '14px !important', color: `${color} !important` }} />}
        label={`${displayScore}%`}
        sx={{ bgcolor: bg, color, fontWeight: 700, fontSize: '0.72rem', height: 22 }}
      />
    );
  }

  // PENDING with no score yet — show pending
  return (
    <Chip
      size="small"
      icon={<HourglassEmpty sx={{ fontSize: '14px !important' }} />}
      label={t('fields.pendingScore')}
      sx={{
        bgcolor: alpha(theme.palette.text.disabled, 0.12),
        color: theme.palette.text.secondary,
        fontWeight: 600,
        fontSize: '0.7rem',
        height: 22
      }}
    />
  );
};
