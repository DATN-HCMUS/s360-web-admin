import { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Stack,
  Tab,
  Tabs,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tooltip,
  IconButton,
  CircularProgress,
  InputAdornment
} from '@mui/material';
import { PeopleAlt, EmojiObjectsOutlined, HowToReg, Psychology } from '@mui/icons-material';
import PageShell from 'shared/ui/components/PageShell';
import { useJobs, type HrJobFilterParams as JobFilterParams } from 'features/hr/jobs';
import { useSuggestedCandidates } from 'shared/api/aiMatchingService';
import { DataEmptyState, DataErrorState } from 'shared/ui/components/DataStates';
import ExplanationModal from '../components/ExplanationModal';
import CandidateCard from '../components/CandidateCard';
import CandidateSkeleton from '../components/CandidateSkeleton';

// ==============================|| MAIN PAGE ||============================== //

const CandidatesPage = () => {
  const [selectedJobId, setSelectedJobId] = useState<string>('');
  const [activeTab, setActiveTab] = useState(0);
  const [explainTarget, setExplainTarget] = useState<{ userId: string; name: string | null } | null>(null);

  const {
    data: jobsData,
    isLoading: loadingJobs,
    isError: jobsError
  } = useJobs({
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
  const canSuggestCandidates = !jobsError && jobs.length > 0;

  return (
    <PageShell eyebrow="Tuyển dụng AI" title="Ứng viên" subtitle="Gợi ý ứng viên phù hợp dựa trên AI cho từng vị trí tuyển dụng.">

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

        {jobsError && (
          <DataErrorState message="Không thể tải danh sách vị trí tuyển dụng. Vui lòng thử lại." sx={{ p: 0, mt: 2 }} />
        )}
      </Paper>

      {!loadingJobs && !jobsError && jobs.length === 0 && (
        <Paper sx={{ p: 6, borderRadius: 3, textAlign: 'center' }}>
          <DataEmptyState
            title="Chưa có vị trí tuyển dụng"
            message="Tạo hoặc kích hoạt một vị trí tuyển dụng để xem gợi ý ứng viên từ AI."
            icon={<EmojiObjectsOutlined fontSize="small" />}
            sx={{ py: 0 }}
          />
        </Paper>
      )}

      {canSuggestCandidates && !selectedJobId && (
        <Paper sx={{ p: 6, borderRadius: 3, textAlign: 'center' }}>
          <DataEmptyState
            title="Chưa chọn vị trí"
            message="Chọn một vị trí tuyển dụng để xem gợi ý ứng viên"
            icon={<EmojiObjectsOutlined fontSize="small" />}
            sx={{ py: 0 }}
          />
        </Paper>
      )}

      {canSuggestCandidates && selectedJobId && (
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
                  <DataErrorState message="Không thể tải gợi ý ứng viên. Vui lòng kiểm tra AI service và thử lại." sx={{ p: 0 }} />
                ) : candidates.length === 0 ? (
                  <DataEmptyState
                    title="Chưa có ứng viên phù hợp"
                    message="Hệ thống cần thêm thời gian để xây dựng dữ liệu."
                    icon={<PeopleAlt fontSize="small" />}
                    sx={{ py: 4 }}
                  />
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
    </PageShell>
  );
};

export default CandidatesPage;
