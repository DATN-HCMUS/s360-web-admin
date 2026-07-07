import { lazy, Suspense, useState } from 'react';
import { Box, Button, Stack, Paper, Typography, Chip, Avatar, LinearProgress, Tooltip, IconButton, Skeleton } from '@mui/material';
import { Psychology, OpenInNew, ExpandMore, ExpandLess } from '@mui/icons-material';
import { useSuggestedCandidates, useMatchFeedback } from 'shared/api/aiMatchingService';
import type { SuggestedCandidate } from 'shared/api/aiMatchingService';
import { useTranslation } from 'react-i18next';

// Lazy-loaded — ExplanationModal pulls in the LLM explanation query, defer until needed
const ExplanationModal = lazy(() => import('features/hr/candidates/components/ExplanationModal'));

// ── Helpers ───────────────────────────────────────────────────────────────────

const scoreColor = (score: number): 'success' | 'warning' | 'error' => (score >= 0.7 ? 'success' : score >= 0.5 ? 'warning' : 'error');

// ── Candidate Row ─────────────────────────────────────────────────────────────

const CandidateRow = ({
  candidate,
  jobId,
  onExplain
}: {
  candidate: SuggestedCandidate;
  jobId: string;
  onExplain: (userId: string, name: string | null) => void;
}) => {
  const { t } = useTranslation();
  const { mutate: sendFeedback } = useMatchFeedback();

  return (
    <Stack direction="row" spacing={1.5} alignItems="center">
      <Avatar src={candidate.avatar_url || undefined} sx={{ width: 40, height: 40, bgcolor: 'primary.light' }}>
        {candidate.full_name?.[0] ?? '?'}
      </Avatar>

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="body2" fontWeight={600} noWrap>
          {candidate.full_name ?? 'Ẩn danh'}
        </Typography>
        {candidate.headline && (
          <Typography variant="caption" color="text.secondary" noWrap display="block">
            {candidate.headline}
          </Typography>
        )}
        {candidate.matched_skills.length > 0 && (
          <Stack direction="row" spacing={0.5} sx={{ mt: 0.5 }} flexWrap="wrap">
            {candidate.matched_skills.slice(0, 3).map((s) => (
              <Chip key={s} label={s} size="small" sx={{ fontSize: '0.65rem', height: 18 }} />
            ))}
            {candidate.matched_skills.length > 3 && (
              <Chip
                label={`+${candidate.matched_skills.length - 3}`}
                size="small"
                variant="outlined"
                sx={{ height: 18, fontSize: '0.65rem' }}
              />
            )}
          </Stack>
        )}
      </Box>

      <Stack alignItems="flex-end" spacing={0.5} sx={{ flexShrink: 0 }}>
        <Chip
          label={`${Math.round(candidate.match_score * 100)}%`}
          size="small"
          color={scoreColor(candidate.match_score)}
          sx={{ fontWeight: 700, fontSize: '0.7rem' }}
        />
        <LinearProgress
          variant="determinate"
          value={candidate.match_score * 100}
          sx={{ width: 60, height: 4, borderRadius: 2 }}
          color={scoreColor(candidate.match_score)}
        />
      </Stack>

      <Stack direction="row" spacing={0.5} sx={{ flexShrink: 0 }}>
        <Tooltip title={t('jobs.viewMatchReason')}>
          <IconButton size="small" color="primary" onClick={() => onExplain(candidate.user_id, candidate.full_name)}>
            <Psychology fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title={t('jobs.viewResume')}>
          <span>
            <IconButton
              size="small"
              disabled={!candidate.resume_url}
              onClick={() => {
                sendFeedback({ jobId, userId: candidate.user_id, action: 'clicked' });
                if (candidate.resume_url) window.open(candidate.resume_url, '_blank');
              }}
            >
              <OpenInNew fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
      </Stack>
    </Stack>
  );
};

// ── Main Section ──────────────────────────────────────────────────────────────

interface JobCandidatesSectionProps {
  jobId: string;
}

const PREVIEW_LIMIT = 5;
const FULL_LIMIT = 30;

const JobCandidatesSection = ({ jobId }: JobCandidatesSectionProps) => {
  const [expanded, setExpanded] = useState(false);
  const [explainTarget, setExplainTarget] = useState<{ userId: string; name: string | null } | null>(null);

  const limit = expanded ? FULL_LIMIT : PREVIEW_LIMIT;
  const { data: suggestionsData, isLoading } = useSuggestedCandidates(jobId, { limit });

  const candidates: SuggestedCandidate[] = suggestionsData?.candidates ?? [];

  return (
    <Paper elevation={0} sx={{ mt: 3, p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
      {/* Header */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <Psychology sx={{ color: 'primary.main' }} />
          <Typography variant="h5" fontWeight={700}>
            Ứng viên phù hợp
          </Typography>
          {suggestionsData?.model_version && (
            <Chip label={`AI · ${suggestionsData.model_version}`} size="small" color="primary" variant="outlined" />
          )}
        </Stack>
        {!isLoading && candidates.length > 0 && (
          <Button size="small" endIcon={expanded ? <ExpandLess /> : <ExpandMore />} onClick={() => setExpanded((prev) => !prev)}>
            {expanded ? 'Thu gọn' : 'Xem tất cả'}
          </Button>
        )}
      </Stack>

      {/* Content */}
      {isLoading ? (
        <Stack spacing={1.5}>
          {[...Array(3)].map((_, i) => (
            <Stack key={i} direction="row" spacing={1.5} alignItems="center">
              <Skeleton variant="circular" width={40} height={40} />
              <Box sx={{ flex: 1 }}>
                <Skeleton width="35%" height={20} />
                <Skeleton width="55%" height={16} />
              </Box>
              <Skeleton width={48} height={24} variant="rounded" />
            </Stack>
          ))}
        </Stack>
      ) : candidates.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
          Chưa có dữ liệu gợi ý. Hệ thống sẽ tự động cập nhật sau khi có đủ hồ sơ ứng viên.
        </Typography>
      ) : (
        <Stack spacing={1.5}>
          {candidates.map((c) => (
            <CandidateRow key={c.user_id} candidate={c} jobId={jobId} onExplain={(userId, name) => setExplainTarget({ userId, name })} />
          ))}
        </Stack>
      )}

      {/* Explanation modal — lazy loaded, only mounted when opened */}
      {explainTarget && (
        <Suspense fallback={null}>
          <ExplanationModal
            open={!!explainTarget}
            onClose={() => setExplainTarget(null)}
            jobId={jobId}
            userId={explainTarget.userId}
            candidateName={explainTarget.name}
          />
        </Suspense>
      )}
    </Paper>
  );
};

export default JobCandidatesSection;
