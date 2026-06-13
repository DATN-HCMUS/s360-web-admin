import { Box, Avatar, Button, Chip, IconButton, LinearProgress, Paper, Stack, Tooltip, Typography } from '@mui/material';
import { CheckCircle, LocationOn, OpenInNew, Psychology } from '@mui/icons-material';
import { useMatchFeedback, type SuggestedCandidate } from 'shared/api/aiMatchingService';
import { useTranslation } from 'react-i18next';

const scoreColor = (score: number): 'success' | 'warning' | 'error' => {
  if (score >= 0.7) return 'success';
  if (score >= 0.5) return 'warning';
  return 'error';
};

const scoreLabel = (score: number) => `${Math.round(score * 100)}%`;

interface CandidateCardProps {
  candidate: SuggestedCandidate;
  jobId: string;
  onExplain: (userId: string, name: string | null) => void;
}

const CandidateCard = ({ candidate, jobId, onExplain }: CandidateCardProps) => {
  const { t } = useTranslation();
  const { mutate: sendFeedback } = useMatchFeedback();

  const handleContact = () => {
    sendFeedback({ jobId, userId: candidate.user_id, action: 'contacted' });
  };

  const handleView = () => {
    sendFeedback({ jobId, userId: candidate.user_id, action: 'clicked' });
    if (candidate.resume_url) window.open(candidate.resume_url, '_blank');
  };

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 2.5,
        borderRadius: 2,
        transition: 'box-shadow 0.2s',
        '&:hover': { boxShadow: 3 }
      }}
    >
      <Stack direction="row" spacing={2} alignItems="flex-start">
        <Avatar src={candidate.avatar_url || undefined} sx={{ width: 52, height: 52, bgcolor: 'primary.light' }}>
          {candidate.full_name?.[0] ?? '?'}
        </Avatar>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
            <Typography variant="subtitle1" fontWeight={600} noWrap>
              {candidate.full_name ?? 'Ẩn danh'}
            </Typography>

            <Chip
              label={scoreLabel(candidate.match_score)}
              color={scoreColor(candidate.match_score)}
              size="small"
              icon={<Psychology sx={{ fontSize: '14px !important' }} />}
              sx={{ fontWeight: 700, fontSize: '0.7rem' }}
            />

            {candidate.location_match && (
              <Tooltip title={t('candidates.sameProvince')}>
                <Chip
                  icon={<LocationOn sx={{ fontSize: '14px !important' }} />}
                  label={t('candidates.locationMatch')}
                  size="small"
                  color="info"
                  variant="outlined"
                />
              </Tooltip>
            )}
          </Stack>

          {candidate.headline && (
            <Typography variant="body2" color="text.secondary" noWrap sx={{ mt: 0.3 }}>
              {candidate.headline}
            </Typography>
          )}

          {candidate.matched_skills.length > 0 && (
            <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ mt: 1 }}>
              {candidate.matched_skills.slice(0, 6).map((skill) => (
                <Chip
                  key={skill}
                  label={skill}
                  size="small"
                  sx={{
                    bgcolor: 'success.lighter',
                    color: 'success.dark',
                    fontWeight: 500,
                    fontSize: '0.7rem',
                    mb: 0.5
                  }}
                />
              ))}
              {candidate.matched_skills.length > 6 && (
                <Chip label={`+${candidate.matched_skills.length - 6}`} size="small" variant="outlined" sx={{ mb: 0.5 }} />
              )}
            </Stack>
          )}

          <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1.5 }}>
            <Typography variant="caption" color="text.secondary" sx={{ flexShrink: 0 }}>
              Hồ sơ:
            </Typography>
            <LinearProgress
              variant="determinate"
              value={candidate.profile_completeness * 100}
              sx={{ flex: 1, height: 6, borderRadius: 3 }}
              color={scoreColor(candidate.profile_completeness)}
            />
            <Typography variant="caption" color="text.secondary" sx={{ flexShrink: 0 }}>
              {Math.round(candidate.profile_completeness * 100)}%
            </Typography>
          </Stack>
        </Box>

        <Stack spacing={1} alignItems="center" sx={{ flexShrink: 0 }}>
          {candidate.resume_url && (
            <Tooltip title={t('candidates.viewCV')}>
              <IconButton size="small" onClick={handleView} color="primary">
                <OpenInNew fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
          <Tooltip title={t('candidates.markContacted')}>
            <IconButton size="small" onClick={handleContact} color="success">
              <CheckCircle fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title={t('candidates.viewMatchReason')}>
            <Button
              size="small"
              variant="outlined"
              startIcon={<Psychology sx={{ fontSize: '14px !important' }} />}
              onClick={() => onExplain(candidate.user_id, candidate.full_name)}
              sx={{ fontSize: '0.7rem', py: 0.25, px: 1, minWidth: 0, whiteSpace: 'nowrap' }}
            >
              Lý do
            </Button>
          </Tooltip>
        </Stack>
      </Stack>
    </Paper>
  );
};

export default CandidateCard;
