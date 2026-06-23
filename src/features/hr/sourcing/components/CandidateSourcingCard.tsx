import { Paper, Stack, Box, Typography, Avatar, Chip, useTheme, LinearProgress, IconButton, Tooltip } from '@mui/material';
import { alpha } from '@mui/material/styles';
import {
  AutoAwesome as AiIcon,
  Verified as VerifiedIcon,
  LocationOnOutlined as LocationIcon,
  BusinessCenterOutlined as ExperienceIcon,
  Psychology as ExplainIcon,
  Description as CvIcon
} from '@mui/icons-material';
import type { SourcingCandidate } from '../model/types';
import { RevealContactButton } from './RevealContactButton';
import { useTranslation } from 'react-i18next';

interface CandidateSourcingCardProps {
  candidate: SourcingCandidate;
  jobId?: string;
  onExplain?: (userId: string, name: string | null) => void;
}

const getScoreInfo = (score: number) => {
  if (score >= 85) return { color: 'info.main', label: 'Rất phù hợp', bg: '#f0f9ff' };
  if (score >= 70) return { color: '#10b981', label: 'Tiềm năng', bg: '#ecfdf5' };
  if (score >= 50) return { color: '#f59e0b', label: 'Trung bình', bg: '#fffbeb' };
  return { color: '#94a3b8', label: 'Thấp', bg: '#f8fafc' };
};

export const CandidateSourcingCard = ({ candidate, jobId, onExplain }: CandidateSourcingCardProps) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const displayName = candidate.fullName?.trim() || 'Ứng viên ẩn danh';

  const displayScore =
    candidate.matchScore != null ? Math.round(candidate.matchScore >= 1 ? candidate.matchScore : candidate.matchScore * 100) : 0;

  const scoreCfg = getScoreInfo(displayScore);

  const matchedSkills = candidate.matchedSkills || [];
  const otherSkills = (candidate.skills || []).filter((s) => !matchedSkills.includes(s)).slice(0, 5);

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        borderRadius: 4,
        border: '1px solid',
        borderColor: alpha(theme.palette.divider, 0.08),
        bgcolor: 'background.paper',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        position: 'relative',
        overflow: 'hidden',
        '&:hover': {
          borderColor: alpha(scoreCfg.color, 0.3),
          boxShadow: `0 12px 24px -10px ${alpha(scoreCfg.color, 0.15)}`,
          transform: 'translateY(-2px)'
        },
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          width: 4,
          height: '100%',
          bgcolor: scoreCfg.color,
          opacity: 0.8
        }
      }}
    >
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
        {/* Left: Avatar & Score */}
        <Stack spacing={2} alignItems="center" sx={{ minWidth: 100 }}>
          <Box sx={{ position: 'relative' }}>
            <Avatar
              src={candidate.avatarUrl ?? undefined}
              sx={{
                width: 80,
                height: 80,
                borderRadius: 3,
                fontSize: '1.5rem',
                fontWeight: 700,
                bgcolor: alpha(scoreCfg.color, 0.1),
                color: scoreCfg.color
              }}
            >
              {displayName.charAt(0)}
            </Avatar>
            {displayScore > 80 && (
              <Box sx={{ position: 'absolute', bottom: -5, right: -5, bgcolor: 'background.paper', borderRadius: '50%', display: 'flex' }}>
                <VerifiedIcon sx={{ color: 'info.main', fontSize: 24 }} />
              </Box>
            )}
          </Box>

          <Box sx={{ textAlign: 'center', width: '100%' }}>
            <Typography variant="h4" sx={{ color: scoreCfg.color, fontWeight: 800, mb: 0.5 }}>
              {displayScore}%
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.disabled', textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700 }}>
              AI Match
            </Typography>
            <Box sx={{ width: '100%', mt: 1, px: 1 }}>
              <LinearProgress
                variant="determinate"
                value={displayScore}
                sx={{
                  height: 4,
                  borderRadius: 2,
                  bgcolor: alpha(scoreCfg.color, 0.1),
                  '& .MuiLinearProgress-bar': { bgcolor: scoreCfg.color }
                }}
              />
            </Box>
          </Box>
        </Stack>

        {/* Center: Info & Skills */}
        <Box flex={1}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1 }}>
            <Box>
              <Typography variant="h3" sx={{ fontWeight: 700, mb: 0.5, color: 'text.primary' }}>
                {displayName}
              </Typography>
              <Stack direction="row" spacing={2} sx={{ color: 'text.secondary', mb: 1.5 }}>
                <Stack direction="row" spacing={0.5} alignItems="center">
                  <ExperienceIcon sx={{ fontSize: 16, opacity: 0.7 }} />
                  <Typography variant="body2">{candidate.headline || 'Chuyên gia công nghệ'}</Typography>
                </Stack>
                <Stack direction="row" spacing={0.5} alignItems="center">
                  <LocationIcon sx={{ fontSize: 16, opacity: 0.7 }} />
                  <Typography variant="body2">Hồ Chí Minh, VN</Typography>
                </Stack>
              </Stack>
            </Box>
            <Chip
              icon={<AiIcon sx={{ fontSize: '14px !important' }} />}
              label={scoreCfg.label}
              size="small"
              sx={{
                bgcolor: scoreCfg.bg,
                color: scoreCfg.color,
                fontWeight: 700,
                borderRadius: 1.5,
                border: '1px solid',
                borderColor: alpha(scoreCfg.color, 0.2)
              }}
            />
          </Stack>

          <Typography
            variant="body2"
            sx={{
              color: 'text.secondary',
              mb: 2,
              fontStyle: 'italic',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden'
            }}
          >
            "
            {candidate.matchReasonSummary ||
              'Ứng viên có kỹ năng nền tảng tốt, phù hợp với yêu cầu về công nghệ và tư duy hệ thống của dự án.'}
            "
          </Typography>

          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {matchedSkills.map((skill) => (
              <Chip
                key={skill}
                label={skill}
                size="small"
                sx={{
                  borderRadius: 1.5,
                  bgcolor: alpha(scoreCfg.color, 0.08),
                  color: scoreCfg.color,
                  fontWeight: 600,
                  fontSize: '0.75rem',
                  border: '1px solid',
                  borderColor: alpha(scoreCfg.color, 0.1)
                }}
              />
            ))}
            {otherSkills.map((skill) => (
              <Chip
                key={skill}
                label={skill}
                size="small"
                variant="outlined"
                sx={{
                  borderRadius: 1.5,
                  color: 'text.secondary',
                  fontSize: '0.75rem',
                  borderColor: 'divider'
                }}
              />
            ))}
          </Stack>
        </Box>

        {/* Right: Action */}
        <Stack justifyContent="center" alignItems="center" spacing={1} sx={{ minWidth: { sm: 120 } }}>
          {candidate.resumeUrl && (
            <Tooltip title={t('sourcing.viewCV')} arrow>
              <IconButton
                size="small"
                component="a"
                href={candidate.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                sx={{
                  bgcolor: alpha(theme.palette.info.main, 0.06),
                  '&:hover': { bgcolor: alpha(theme.palette.info.main, 0.12) }
                }}
              >
                <CvIcon fontSize="small" color="info" />
              </IconButton>
            </Tooltip>
          )}
          {jobId && onExplain && (
            <Tooltip title={t('sourcing.viewMatchReason')} arrow>
              <IconButton
                size="small"
                onClick={() => onExplain(candidate.userId, candidate.fullName)}
                sx={{
                  bgcolor: alpha(theme.palette.primary.main, 0.06),
                  '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.12) }
                }}
              >
                <ExplainIcon fontSize="small" color="primary" />
              </IconButton>
            </Tooltip>
          )}
          <RevealContactButton userId={candidate.userId} />
        </Stack>
      </Stack>
    </Paper>
  );
};
