import { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Stack,
  Avatar,
  Chip,
  LinearProgress,
  Skeleton,
  Tab,
  Tabs,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Tooltip,
  IconButton,
  Button,
  CircularProgress,
  InputAdornment
} from '@mui/material';
import { PeopleAlt, LocationOn, CheckCircle, OpenInNew, EmojiObjectsOutlined, HowToReg, Psychology } from '@mui/icons-material';
import { useJobs, type HrJobFilterParams as JobFilterParams } from 'features/hr/jobs';
import { useSuggestedCandidates, useMatchFeedback, type SuggestedCandidate } from 'shared/api/aiMatchingService';
import ExplanationModal from '../components/ExplanationModal';

// ==============================|| HELPERS ||============================== //

const scoreColor = (score: number): 'success' | 'warning' | 'error' => {
  if (score >= 0.7) return 'success';
  if (score >= 0.5) return 'warning';
  return 'error';
};

const scoreLabel = (score: number) => `${Math.round(score * 100)}%`;

// ==============================|| CANDIDATE CARD ||============================== //

const CandidateCard = ({
  candidate,
  jobId,
  onExplain
}: {
  candidate: SuggestedCandidate;
  jobId: string;
  onExplain: (userId: string, name: string | null) => void;
}) => {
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
              <Tooltip title="Cùng tỉnh/thành phố với vị trí công việc">
                <Chip
                  icon={<LocationOn sx={{ fontSize: '14px !important' }} />}
                  label="Địa điểm phù hợp"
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
            <Tooltip title="Xem hồ sơ / CV">
              <IconButton size="small" onClick={handleView} color="primary">
                <OpenInNew fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
          <Tooltip title="Đánh dấu đã liên hệ">
            <IconButton size="small" onClick={handleContact} color="success">
              <CheckCircle fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Xem lý do phù hợp">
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

// ==============================|| SKELETON ||============================== //

const CandidateSkeleton = () => (
  <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2 }}>
    <Stack direction="row" spacing={2}>
      <Skeleton variant="circular" width={52} height={52} />
      <Box sx={{ flex: 1 }}>
        <Skeleton width="40%" height={24} />
        <Skeleton width="60%" height={18} sx={{ mt: 0.5 }} />
        <Skeleton width="80%" height={18} sx={{ mt: 1 }} />
      </Box>
    </Stack>
  </Paper>
);

// ==============================|| MAIN PAGE ||============================== //

const CandidatesPage = () => {
  const [selectedJobId, setSelectedJobId] = useState<string>('');
  const [activeTab, setActiveTab] = useState(0);
  const [explainTarget, setExplainTarget] = useState<{ userId: string; name: string | null } | null>(null);

  const { data: jobsData, isLoading: loadingJobs } = useJobs({
    page: 1,
    limit: 50
  } as JobFilterParams);

  const {
    data: suggestionsData,
    isLoading: loadingSuggestions,
    isError: suggestionsError
  } = useSuggestedCandidates(selectedJobId, { limit: 30 });

  const jobs = jobsData?.jobs ?? [];
  const candidates = suggestionsData?.candidates ?? [];
  return (
    <Stack spacing={3}>
      <Stack direction="row" spacing={1.5} alignItems="center">
        <PeopleAlt sx={{ fontSize: 32, color: 'primary.main' }} />
        <Box>
          <Typography variant="h3">Ứng viên</Typography>
          <Typography variant="body2" color="text.secondary">
            Gợi ý ứng viên phù hợp dựa trên AI cho từng vị trí tuyển dụng
          </Typography>
        </Box>
      </Stack>

      <Paper sx={{ p: 2.5, borderRadius: 3 }}>
        <FormControl fullWidth size="small">
          <InputLabel>{loadingJobs ? 'Đang tải...' : 'Chọn vị trí tuyển dụng'}</InputLabel>
          <Select
            value={selectedJobId}
            onChange={(e) => {
              setSelectedJobId(e.target.value);
              setActiveTab(0);
            }}
            label={loadingJobs ? 'Đang tải...' : 'Chọn vị trí tuyển dụng'}
            disabled={loadingJobs}
            endAdornment={
              loadingJobs ? (
                <InputAdornment position="end" sx={{ mr: 3 }}>
                  <CircularProgress size={16} />
                </InputAdornment>
              ) : undefined
            }
          >
            {jobs.map((job) => (
              <MenuItem key={job.id} value={job.id}>
                {job.title}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Paper>

      {!selectedJobId ? (
        <Paper sx={{ p: 6, borderRadius: 3, textAlign: 'center' }}>
          <EmojiObjectsOutlined sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
          <Typography variant="h6" color="text.secondary">
            Chọn một vị trí tuyển dụng để xem gợi ý ứng viên
          </Typography>
        </Paper>
      ) : (
        <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
          <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)} sx={{ px: 2, borderBottom: 1, borderColor: 'divider' }}>
            <Tab
              icon={<Psychology sx={{ fontSize: 18 }} />}
              iconPosition="start"
              label={`AI Gợi ý${candidates.length > 0 ? ` (${candidates.length})` : ''}`}
            />
            <Tab icon={<HowToReg sx={{ fontSize: 18 }} />} iconPosition="start" label="Đã ứng tuyển" />
          </Tabs>

          <Box sx={{ p: 3 }}>
            {activeTab === 0 && (
              <Stack spacing={2}>
                {suggestionsData?.model_version && (
                  <Stack direction="row" justifyContent="flex-end">
                    <Typography variant="caption" color="text.disabled">
                      Model: {suggestionsData.model_version}
                    </Typography>
                  </Stack>
                )}

                {loadingSuggestions ? (
                  <Stack spacing={1.5}>
                    {[...Array(5)].map((_, i) => (
                      <CandidateSkeleton key={i} />
                    ))}
                  </Stack>
                ) : suggestionsError ? (
                  <Alert severity="error">Không thể tải gợi ý ứng viên. Vui lòng kiểm tra AI service và thử lại.</Alert>
                ) : candidates.length === 0 ? (
                  <Box sx={{ textAlign: 'center', py: 6 }}>
                    <PeopleAlt sx={{ fontSize: 48, color: 'text.disabled', mb: 1.5 }} />
                    <Typography color="text.secondary">
                      Chưa có ứng viên phù hợp. Hệ thống cần thêm thời gian để xây dựng dữ liệu.
                    </Typography>
                  </Box>
                ) : (
                  <Stack spacing={1.5}>
                    {candidates.map((c) => (
                      <CandidateCard
                        key={c.user_id}
                        candidate={c}
                        jobId={selectedJobId}
                        onExplain={(userId, name) => setExplainTarget({ userId, name })}
                      />
                    ))}
                  </Stack>
                )}
              </Stack>
            )}

            {activeTab === 1 && (
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <HowToReg sx={{ fontSize: 48, color: 'text.disabled', mb: 1.5 }} />
                <Typography color="text.secondary">Danh sách ứng viên đã nộp hồ sơ sẽ hiển thị ở đây.</Typography>
              </Box>
            )}
          </Box>
        </Paper>
      )}
      {explainTarget && (
        <ExplanationModal
          open={!!explainTarget}
          onClose={() => setExplainTarget(null)}
          jobId={selectedJobId}
          userId={explainTarget.userId}
          candidateName={explainTarget.name}
        />
      )}
    </Stack>
  );
};

export default CandidatesPage;
