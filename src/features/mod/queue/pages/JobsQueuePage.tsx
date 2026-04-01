import { useMemo, useState } from 'react';
import MainCard from 'components/cards/MainCard';
import {
  Alert,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import ThumbDownIcon from '@mui/icons-material/ThumbDown';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import { notifyError, notifySuccess } from 'utils/notification';
import { parseApiError } from 'shared/api/error';
import { useModerateJobMutation } from '../hooks/useModerationMutations';
import { useModerationJobsQuery } from '../hooks/useModerationJobsQuery';
import type {
  JobModerationStatus,
  JobModerationStatusFilter,
  ModerationJob,
} from '../model/types';

type JobDecisionStatus = 'approved' | 'rejected';

const statusLabel = (status: JobModerationStatusFilter): string => {
  if (status === 'all') return 'Tất cả';
  if (status === 'pending_moderation') return 'Chờ duyệt';
  if (status === 'active') return 'Đã duyệt';
  return 'Đã từ chối';
};

const jobStatusLabel = (status: JobModerationStatus): string => {
  if (status === 'pending_moderation') return 'Chờ duyệt';
  if (status === 'active') return 'Đã duyệt';
  return 'Đã từ chối';
};

const statusColor = (status: JobModerationStatus): 'default' | 'success' | 'warning' | 'error' => {
  if (status === 'active') return 'success';
  if (status === 'rejected') return 'error';
  return 'warning';
};

const decisionLabel = (status: JobDecisionStatus): string =>
  status === 'approved' ? 'duyệt' : 'từ chối';

const formatDateTime = (value?: string | null): string => {
  if (!value) return 'N/A';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default function JobsQueuePage() {
  const [statusFilter, setStatusFilter] = useState<JobModerationStatusFilter>('pending_moderation');
  const [keyword, setKeyword] = useState('');
  const [selectedJob, setSelectedJob] = useState<ModerationJob | null>(null);
  const [decisionStatus, setDecisionStatus] = useState<JobDecisionStatus>('approved');
  const [decisionReason, setDecisionReason] = useState('');

  const jobsQuery = useModerationJobsQuery(statusFilter, keyword);
  const moderateJobMutation = useModerateJobMutation();

  const jobs = useMemo(
    () => jobsQuery.data?.jobs ?? [],
    [jobsQuery.data?.jobs],
  );

  const openDecisionDialog = (job: ModerationJob, status: JobDecisionStatus) => {
    setSelectedJob(job);
    setDecisionStatus(status);
    setDecisionReason('');
  };

  const closeDecisionDialog = () => {
    if (moderateJobMutation.isPending) return;
    setSelectedJob(null);
  };

  const submitDecision = () => {
    if (!selectedJob) return;

    const reason = decisionReason.trim();
    if (!reason) {
      notifyError('Vui lòng nhập lý do cho quyết định duyệt.');
      return;
    }

    moderateJobMutation.mutate(
      {
        jobId: selectedJob.id,
        status: decisionStatus,
        reason,
      },
      {
        onSuccess: () => {
          notifySuccess(`Đã ${decisionLabel(decisionStatus)} job thành công.`);
          setSelectedJob(null);
        },
        onError: (error: unknown) => {
          const parsed = parseApiError(error, 'Không thể cập nhật quyết định duyệt job.');
          notifyError(parsed.message);
        },
      },
    );
  };

  return (
    <MainCard title="Job Moderation Queue">
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2.5 }}>
        <TextField
          select
          label="Trạng thái"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value as JobModerationStatusFilter)}
          sx={{ minWidth: 220 }}
        >
          {(['pending_moderation', 'active', 'rejected', 'all'] as const).map((status) => (
            <MenuItem key={status} value={status}>
              {statusLabel(status)}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          label="Tìm theo job/công ty"
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          sx={{ minWidth: 280 }}
        />
      </Stack>

      {jobsQuery.isLoading && (
        <Stack alignItems="center" sx={{ py: 6 }}>
          <CircularProgress />
        </Stack>
      )}

      {jobsQuery.isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          Không thể tải hàng đợi duyệt job.
        </Alert>
      )}

      {!jobsQuery.isLoading && !jobsQuery.isError && jobs.length === 0 && (
        <Alert severity="info" sx={{ mb: 2 }}>
          Không có job nào trong trạng thái đã chọn.
        </Alert>
      )}

      <Stack spacing={2}>
        {jobs.map((job) => {
          const isPendingModeration = job.status === 'pending_moderation';

          return (
            <Card key={job.id} variant="outlined">
              <CardContent>
                <Stack spacing={1.5}>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="space-between" alignItems={{ sm: 'center' }}>
                    <Stack direction="row" spacing={1.2} alignItems="center" flexWrap="wrap" useFlexGap>
                      <WorkOutlineIcon color="action" />
                      <Typography variant="subtitle1" fontWeight={700}>
                        {job.title || 'Untitled job'}
                      </Typography>
                      <Chip size="small" color={statusColor(job.status)} label={jobStatusLabel(job.status)} />
                    </Stack>
                    <Typography variant="caption" color="text.secondary">
                      Cập nhật: {formatDateTime(job.updatedAt)}
                    </Typography>
                  </Stack>

                  <Typography variant="body2" color="text.secondary">
                    Công ty: {job.companyName || 'N/A'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Apply count: {job.applyCount}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Deadline: {formatDateTime(job.deadline)}
                  </Typography>

                  <Stack direction="row" spacing={1} justifyContent="flex-end">
                    <Button
                      variant="contained"
                      color="success"
                      startIcon={<ThumbUpIcon />}
                      onClick={() => openDecisionDialog(job, 'approved')}
                      disabled={moderateJobMutation.isPending || !isPendingModeration}
                    >
                      Approve
                    </Button>
                    <Button
                      variant="outlined"
                      color="error"
                      startIcon={<ThumbDownIcon />}
                      onClick={() => openDecisionDialog(job, 'rejected')}
                      disabled={moderateJobMutation.isPending || !isPendingModeration}
                    >
                      Reject
                    </Button>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          );
        })}
      </Stack>

      <Dialog open={Boolean(selectedJob)} onClose={closeDecisionDialog} fullWidth maxWidth="sm">
        <DialogTitle>
          {decisionStatus === 'approved' ? 'Duyệt job' : 'Từ chối job'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={1.25} sx={{ mt: 0.5 }}>
            <Typography variant="body2" color="text.secondary">
              Job: {selectedJob?.title || 'N/A'}
            </Typography>
            <TextField
              label="Lý do"
              value={decisionReason}
              onChange={(event) => setDecisionReason(event.target.value)}
              required
              multiline
              minRows={3}
              autoFocus
              placeholder="Nhập lý do để lưu moderation log"
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={closeDecisionDialog} disabled={moderateJobMutation.isPending}>
            Hủy
          </Button>
          <Button
            variant="contained"
            onClick={submitDecision}
            disabled={moderateJobMutation.isPending || !decisionReason.trim()}
          >
            {moderateJobMutation.isPending ? 'Đang lưu...' : 'Xác nhận'}
          </Button>
        </DialogActions>
      </Dialog>
    </MainCard>
  );
}
