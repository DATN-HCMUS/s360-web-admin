import { Paper, Stack, Box, Typography, Avatar, Chip, Button, useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { Psychology as PsychologyIcon, OpenInNew } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
// Note: /hr/candidates/:userId route does not exist yet — open profile in new tab via query param when available
import type { SourcingCandidate } from '../model/types';
import { RevealContactButton } from './RevealContactButton';

interface CandidateSourcingCardProps {
  candidate: SourcingCandidate;
}

const scoreColor = (score: number) => {
  if (score >= 75) return { color: '#16a34a', bg: '#dcfce7' };
  if (score >= 50) return { color: '#d97706', bg: '#fef3c7' };
  return { color: '#dc2626', bg: '#fee2e2' };
};

export const CandidateSourcingCard = ({ candidate }: CandidateSourcingCardProps) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const displayName = candidate.fullName?.trim() || 'Ứng viên';
  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const displayScore =
    candidate.matchScore != null ? Math.round(candidate.matchScore >= 1 ? candidate.matchScore : candidate.matchScore * 100) : null;
  const colorCfg = displayScore != null ? scoreColor(displayScore) : null;

  const allSkills = [...candidate.matchedSkills, ...candidate.skills.filter((s) => !candidate.matchedSkills.includes(s))].slice(0, 6);

  return (
    <Paper
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2.5,
        p: 2,
        transition: 'box-shadow 0.2s',
        '&:hover': { boxShadow: 3 }
      }}
    >
      <Stack direction="row" spacing={2} alignItems="flex-start">
        {/* Avatar */}
        <Avatar
          src={candidate.avatarUrl ?? undefined}
          sx={{
            width: 48,
            height: 48,
            bgcolor: alpha(theme.palette.primary.main, 0.15),
            color: theme.palette.primary.main,
            fontWeight: 700,
            flexShrink: 0
          }}
        >
          {!candidate.avatarUrl && initials}
        </Avatar>

        {/* Info */}
        <Box flex={1} minWidth={0}>
          <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap" mb={0.5}>
            <Typography variant="subtitle2" fontWeight={700} noWrap>
              {displayName}
            </Typography>
            {colorCfg && displayScore != null && (
              <Chip
                size="small"
                icon={<PsychologyIcon sx={{ fontSize: '13px !important', color: `${colorCfg.color} !important` }} />}
                label={`${displayScore}% phù hợp`}
                sx={{ bgcolor: colorCfg.bg, color: colorCfg.color, fontWeight: 700, fontSize: '0.68rem', height: 20 }}
              />
            )}
          </Stack>

          {candidate.headline && (
            <Typography variant="body2" color="text.secondary" fontSize="0.78rem" noWrap mb={0.75}>
              {candidate.headline}
            </Typography>
          )}

          {candidate.matchReasonSummary && (
            <Typography variant="caption" color="text.disabled" fontSize="0.72rem" display="block" mb={0.75}>
              {candidate.matchReasonSummary}
            </Typography>
          )}

          {allSkills.length > 0 && (
            <Stack direction="row" spacing={0.5} useFlexGap flexWrap="wrap">
              {allSkills.map((skill) => (
                <Chip
                  key={skill}
                  label={skill}
                  size="small"
                  sx={{
                    height: 18,
                    fontSize: '0.65rem',
                    bgcolor: candidate.matchedSkills.includes(skill) ? alpha('#16a34a', 0.08) : alpha('#94a3b8', 0.1),
                    color: candidate.matchedSkills.includes(skill) ? '#16a34a' : 'text.secondary'
                  }}
                />
              ))}
            </Stack>
          )}
        </Box>

        {/* Actions */}
        <Stack spacing={0.75} alignItems="flex-end" flexShrink={0}>
          <RevealContactButton userId={candidate.userId} />
          <Button
            size="small"
            variant="text"
            startIcon={<OpenInNew sx={{ fontSize: 13 }} />}
            onClick={() => navigate('/hr/jobs')}
            sx={{ fontSize: '0.72rem', height: 26, px: 1 }}
          >
            Xem jobs
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
};
