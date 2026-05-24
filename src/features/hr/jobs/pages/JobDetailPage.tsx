import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Button,
  Alert,
  Grid,
  Stack,
  Tabs,
  Tab,
  Badge,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Skeleton,
  TextField,
  Typography
} from '@mui/material';
import { useTheme, alpha } from '@mui/material/styles';
import {
  BusinessCenter,
  CalendarToday,
  CheckCircle,
  ChecklistRtl,
  InfoOutlined,
  ManageHistory,
  PeopleAlt,
  TrendingUp,
  WorkOutline
} from '@mui/icons-material';
import {
  useJob,
  useDeleteJob,
  useDuplicateJob,
  usePublishJobNow,
  useRegenerateAiSummary,
  useUpdateJobStatus,
  useCreateModerationAppealMutation,
  useJobModerationLogs
} from 'features/hr/jobs';
import { parseApiError } from 'shared/api/error';
import { notifyError, notifySuccess } from 'utils/notification';
import {
  JobCandidatesTab,
  JobAiSummaryPanel,
  JobDetailHeader,
  JobDetailSidebar,
  JobDetailSkeleton,
  JobModerationLogsPanel,
  JobRichTextSection,
  JobScreeningQuestionsPanel,
  JobStatCard
} from '../components';
import type { HrJobLifecycleStatus } from '../model/types';
import { formatDate } from '../utils/formatters';

// Lazy-load AI candidates section — defers AI matching bundle until needed
const JobCandidatesSection = lazy(() => import('../components/JobCandidatesSection'));

// ── Tab Panel helper ──────────────────────────────────────────────────────────
interface TabPanelProps {
  children?: React.ReactNode;
  value: number;
  index: number;
}
const TabPanel = ({ children, value, index }: TabPanelProps) => (
  <Box role="tabpanel" hidden={value !== index} sx={{ pt: 3 }}>
    {value === index && children}
  </Box>
);

const LIFECYCLE_STATUS_META: Record<HrJobLifecycleStatus, { label: string; color: 'default' | 'success' | 'warning' | 'error' }> = {
  draft: { label: 'Nháp', color: 'default' },
  pending_moderation: { label: 'Chờ duyệt', color: 'warning' },
  hidden_by_report: { label: 'Ẩn do báo cáo', color: 'warning' },
  active: { label: 'Đang tuyển', color: 'success' },
  rejected: { label: 'Bị từ chối', color: 'error' },
  closed: { label: 'Đã đóng', color: 'default' },
  deleted: { label: 'Đã xóa mềm', color: 'error' }
};

const LIFECYCLE_TRANSITIONS: Record<HrJobLifecycleStatus, HrJobLifecycleStatus[]> = {
  draft: ['pending_moderation', 'deleted'],
  pending_moderation: ['deleted'],
  hidden_by_report: [],
  rejected: ['pending_moderation', 'deleted'],
  active: ['closed', 'deleted'],
  closed: ['deleted'],
  deleted: []
};

const normalizeLifecycleStatus = (status?: string): HrJobLifecycleStatus => {
  switch (status) {
    case 'draft':
    case 'pending_moderation':
    case 'active':
    case 'hidden_by_report':
    case 'rejected':
    case 'closed':
    case 'deleted':
      return status;
    case 'pending':
      return 'pending_moderation';
    case 'expired':
      return 'closed';
    default:
      return 'draft';
  }
};

const getTransitionLabel = (fromStatus: HrJobLifecycleStatus, toStatus: HrJobLifecycleStatus): string => {
  if (fromStatus === 'draft' && toStatus === 'pending_moderation') return 'Gửi duyệt';
  if (fromStatus === 'rejected' && toStatus === 'pending_moderation') return 'Gửi duyệt lại';

  switch (toStatus) {
    case 'active':
      return 'Duyệt và kích hoạt';
    case 'rejected':
      return 'Từ chối bài đăng';
    case 'closed':
      return 'Đóng tin tuyển dụng';
    case 'deleted':
      return 'Xóa mềm bài đăng';
    default:
      return `Chuyển sang ${LIFECYCLE_STATUS_META[toStatus].label}`;
  }
};

const JobDetailPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState(0);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [selectedNextStatus, setSelectedNextStatus] = useState<HrJobLifecycleStatus | ''>('');
  const [statusReason, setStatusReason] = useState('');
  const [appealDialogOpen, setAppealDialogOpen] = useState(false);
  const [appealReason, setAppealReason] = useState('');

  const { data: job, isLoading, isError, refetch } = useJob(id ?? '');
  const { data: moderationLogsData } = useJobModerationLogs(id ?? '');
  const deleteJobMutation = useDeleteJob();
  const duplicateJobMutation = useDuplicateJob();
  const publishNowMutation = usePublishJobNow();
  const regenerateAiSummaryMutation = useRegenerateAiSummary();
  const updateStatusMutation = useUpdateJobStatus();
  const createAppealMutation = useCreateModerationAppealMutation();

  const handleBack = () => navigate('/hr/jobs');
  const handleEdit = () => navigate(`/hr/jobs/${id}/edit`);

  const handleDuplicate = () => {
    if (!id) return;
    duplicateJobMutation.mutate(id, {
      onSuccess: (newJob: { id?: string }) => {
        if (newJob?.id) navigate(`/hr/jobs/${newJob.id}`);
      }
    });
  };

  const handleDelete = () => {
    if (!id) return;
    if (window.confirm('Bạn có chắc chắn muốn xóa tin tuyển dụng này không?')) {
      deleteJobMutation.mutate(id, {
        onSuccess: () => navigate('/hr/jobs')
      });
    }
  };

  const currentLifecycleStatus = normalizeLifecycleStatus(job?.status);
  const availableTransitions = LIFECYCLE_TRANSITIONS[currentLifecycleStatus] ?? [];
  const canUpdateLifecycle = Boolean(id && availableTransitions.length > 0);

  const latestDeletionLog = useMemo(() => {
    const logs = moderationLogsData?.logs ?? [];
    const deletionLogs = logs.filter((log) => log.toStatus === 'deleted');
    if (deletionLogs.length === 0) return null;

    return [...deletionLogs].sort((a, b) => {
      const timeA = new Date(a.createdAt).getTime();
      const timeB = new Date(b.createdAt).getTime();
      return timeB - timeA;
    })[0];
  }, [moderationLogsData?.logs]);

  const isModerationDeleted =
    !!latestDeletionLog && (latestDeletionLog.fromStatus === 'hidden_by_report' || latestDeletionLog.fromStatus === 'pending_moderation');

  const canCreateAppeal = Boolean(id) && currentLifecycleStatus === 'deleted' && isModerationDeleted;

  const publishDateMs = job?.publishDate ? new Date(job.publishDate).getTime() : NaN;
  const isApprovedForPublishNow = currentLifecycleStatus === 'active' || job?.isActive === true;
  const canPublishNow = Boolean(id) && isApprovedForPublishNow && Number.isFinite(publishDateMs) && publishDateMs > Date.now();

  useEffect(() => {
    const status = job?.aiSummaryStatus;
    if (status !== 'queued' && status !== 'generating') return undefined;

    const timer = window.setInterval(() => {
      void refetch();
    }, 2500);

    return () => window.clearInterval(timer);
  }, [job?.aiSummaryStatus, refetch]);

  const handleOpenStatusDialog = () => {
    if (!canUpdateLifecycle) return;
    setSelectedNextStatus(availableTransitions[0]);
    setStatusReason('');
    setStatusDialogOpen(true);
  };

  const handleCloseStatusDialog = () => {
    if (updateStatusMutation.isPending) return;
    setStatusDialogOpen(false);
  };

  const handleConfirmStatusUpdate = () => {
    if (!id || !selectedNextStatus) return;

    const trimmedReason = statusReason.trim();

    if (selectedNextStatus === 'rejected' && !trimmedReason) {
      notifyError('Vui lòng nhập lý do từ chối để HR có thể xử lý và gửi duyệt lại.');
      return;
    }

    updateStatusMutation.mutate(
      {
        id,
        status: selectedNextStatus,
        reason: trimmedReason || undefined
      },
      {
        onSuccess: () => {
          notifySuccess(`Đã cập nhật trạng thái sang "${LIFECYCLE_STATUS_META[selectedNextStatus].label}".`);
          setStatusDialogOpen(false);
          setStatusReason('');
          setActiveTab(2);

          if (selectedNextStatus === 'deleted') {
            navigate('/hr/jobs');
          }
        },
        onError: (error) => {
          const parsed = parseApiError(error, 'Không thể cập nhật trạng thái bài đăng.');
          notifyError(parsed.message);
        }
      }
    );
  };

  const handlePublishNow = () => {
    if (!id || !canPublishNow) return;

    publishNowMutation.mutate(id, {
      onSuccess: () => {
        notifySuccess('Đã publish job ngay lập tức.');
      },
      onError: (error) => {
        const parsed = parseApiError(error, 'Không thể publish job ngay lúc này.');
        notifyError(parsed.message);
      }
    });
  };

  const handleRegenerateAiSummary = () => {
    if (!id) return;

    regenerateAiSummaryMutation.mutate(id, {
      onSuccess: () => {
        notifySuccess('Đã đưa AI Job Summary vào hàng đợi tạo lại.');
        void refetch();
      },
      onError: (error) => {
        const parsed = parseApiError(error, 'Không thể tạo lại AI Job Summary lúc này.');
        notifyError(parsed.message);
      }
    });
  };

  const handleOpenAppealDialog = () => {
    if (!canCreateAppeal) return;
    setAppealReason('');
    setAppealDialogOpen(true);
  };

  const handleCloseAppealDialog = () => {
    if (createAppealMutation.isPending) return;
    setAppealDialogOpen(false);
  };

  const handleSubmitAppeal = () => {
    if (!id) return;

    const reason = appealReason.trim();
    if (reason.length < 10) {
      notifyError('Lý do kháng nghị cần tối thiểu 10 ký tự.');
      return;
    }

    createAppealMutation.mutate(
      {
        jobId: id,
        reason
      },
      {
        onSuccess: () => {
          notifySuccess('Đã gửi kháng nghị moderation thành công.');
          setAppealDialogOpen(false);
          setAppealReason('');
        },
        onError: (error) => {
          const parsed = parseApiError(error, 'Không thể gửi kháng nghị lúc này.');
          notifyError(parsed.message);
        }
      }
    );
  };

  if (isLoading) return <JobDetailSkeleton />;

  if (isError || !job) {
    return (
      <Box>
        <Button onClick={handleBack} sx={{ mb: 3, textTransform: 'none' }}>
          Quay lại danh sách
        </Button>
        <Alert severity="error" sx={{ borderRadius: 3 }}>
          Không thể tải thông tin việc làm. Vui lòng thử lại sau.
        </Alert>
      </Box>
    );
  }

  const daysUntilDeadline = Math.ceil((new Date(job.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));

  return (
    <Box>
      <JobDetailHeader
        job={job}
        daysUntilDeadline={daysUntilDeadline}
        onBack={handleBack}
        onEdit={handleEdit}
        onDuplicate={handleDuplicate}
        onDelete={handleDelete}
        onOpenLifecycleDialog={handleOpenStatusDialog}
        onPublishNow={handlePublishNow}
        isDuplicating={duplicateJobMutation.isPending}
        isDeleting={deleteJobMutation.isPending}
        isUpdatingStatus={updateStatusMutation.isPending}
        isPublishingNow={publishNowMutation.isPending}
        canUpdateLifecycle={canUpdateLifecycle}
        canPublishNow={canPublishNow}
        lifecycleStatusLabel={LIFECYCLE_STATUS_META[currentLifecycleStatus].label}
        lifecycleStatusColor={LIFECYCLE_STATUS_META[currentLifecycleStatus].color}
      />

      {currentLifecycleStatus === 'deleted' && (
        <Alert
          severity={canCreateAppeal ? 'warning' : 'info'}
          sx={{ mb: 3, borderRadius: 2.5 }}
          action={
            canCreateAppeal ? (
              <Button
                color="inherit"
                size="small"
                variant="outlined"
                onClick={handleOpenAppealDialog}
                disabled={createAppealMutation.isPending}
              >
                Gửi kháng nghị
              </Button>
            ) : undefined
          }
        >
          {canCreateAppeal
            ? 'Job đã bị moderation xóa. Bạn có thể gửi kháng nghị để moderator xem xét khôi phục.'
            : 'Job đã ở trạng thái deleted. Chỉ các trường hợp xóa bởi moderation mới có thể gửi kháng nghị.'}
        </Alert>
      )}

      {/* ── Stats Row ─────────────────────────────────────────────────── */}
      <Stack direction="row" spacing={2} sx={{ mb: 3 }} flexWrap="wrap">
        <JobStatCard icon={<PeopleAlt />} label="Ứng viên" value={job.applyCount ?? 0} color={theme.palette.primary.main} />
        <JobStatCard
          icon={<TrendingUp />}
          label="Ngày còn lại"
          value={daysUntilDeadline > 0 ? daysUntilDeadline : 0}
          color={daysUntilDeadline < 7 ? theme.palette.error.main : theme.palette.success.main}
        />
        <JobStatCard icon={<CalendarToday />} label="Đăng ngày" value={formatDate(job.createdAt)} color={theme.palette.info.main} />
      </Stack>

      {/* ── Tabs ──────────────────────────────────────────────────────── */}
      <Box
        sx={{
          borderRadius: 3,
          border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
          overflow: 'hidden',
          bgcolor: 'background.paper'
        }}
      >
        <Tabs
          value={activeTab}
          onChange={(_, v) => setActiveTab(v)}
          sx={{
            px: 2,
            borderBottom: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
            '& .MuiTab-root': { textTransform: 'none', fontWeight: 600, minHeight: 52 },
            '& .Mui-selected': { color: theme.palette.primary.main },
            '& .MuiTabs-indicator': { height: 3, borderRadius: '3px 3px 0 0' }
          }}
        >
          <Tab icon={<InfoOutlined sx={{ fontSize: 18 }} />} iconPosition="start" label="Thông tin" id="tab-info" />
          <Tab icon={<ChecklistRtl sx={{ fontSize: 18 }} />} iconPosition="start" label="Câu hỏi sàng lọc" id="tab-screening" />
          <Tab icon={<ManageHistory sx={{ fontSize: 18 }} />} iconPosition="start" label="Lịch sử duyệt" id="tab-moderation" />
          <Tab
            icon={
              <Badge
                badgeContent={job.applyCount ?? 0}
                color="primary"
                max={99}
                sx={{ '& .MuiBadge-badge': { fontSize: '0.65rem', height: 16, minWidth: 16 } }}
              >
                <PeopleAlt sx={{ fontSize: 18 }} />
              </Badge>
            }
            iconPosition="start"
            label="Ứng viên"
            id="tab-candidates"
          />
        </Tabs>

        <Box sx={{ p: 3 }}>
          {/* ── Tab 0: Job Info ── */}
          <TabPanel value={activeTab} index={0}>
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, md: 8 }}>
                <Stack spacing={3}>
                  <JobAiSummaryPanel
                    job={job}
                    onRegenerate={handleRegenerateAiSummary}
                    isRegenerating={regenerateAiSummaryMutation.isPending}
                  />
                  <JobRichTextSection title="Mô tả công việc" html={job.description} icon={<BusinessCenter sx={{ fontSize: 20 }} />} />
                  <JobRichTextSection title="Yêu cầu ứng viên" html={job.requirements} icon={<WorkOutline sx={{ fontSize: 20 }} />} />
                  <JobRichTextSection title="Quyền lợi" html={job.benefits} icon={<CheckCircle sx={{ fontSize: 20 }} />} />
                </Stack>
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <JobDetailSidebar job={job} />
              </Grid>
            </Grid>
          </TabPanel>

          {/* ── Tab 1: Screening Questions ── */}
          <TabPanel value={activeTab} index={1}>
            {id && <JobScreeningQuestionsPanel jobId={id} />}
          </TabPanel>

          {/* ── Tab 2: Moderation Logs ── */}
          <TabPanel value={activeTab} index={2}>
            {id && <JobModerationLogsPanel jobId={id} />}
          </TabPanel>

          {/* ── Tab 3: Applied Candidates ── */}
          <TabPanel value={activeTab} index={3}>
            {id && <JobCandidatesTab jobId={id} />}
          </TabPanel>
        </Box>
      </Box>

      <Dialog open={statusDialogOpen} onClose={handleCloseStatusDialog} fullWidth maxWidth="sm">
        <DialogTitle>Cập nhật trạng thái bài đăng</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Alert severity="info" sx={{ borderRadius: 2 }}>
              Trạng thái hiện tại: <strong>{LIFECYCLE_STATUS_META[currentLifecycleStatus].label}</strong>
            </Alert>

            <TextField
              select
              fullWidth
              label="Hành động"
              value={selectedNextStatus}
              onChange={(event) => setSelectedNextStatus(event.target.value as HrJobLifecycleStatus)}
            >
              {availableTransitions.map((status) => (
                <MenuItem key={status} value={status}>
                  {getTransitionLabel(currentLifecycleStatus, status)}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              fullWidth
              label={selectedNextStatus === 'rejected' ? 'Lý do từ chối *' : 'Lý do/Ghi chú (tùy chọn)'}
              value={statusReason}
              onChange={(event) => setStatusReason(event.target.value)}
              multiline
              minRows={3}
              placeholder={
                selectedNextStatus === 'rejected'
                  ? 'Ví dụ: Nội dung chưa rõ yêu cầu công việc và thiếu thông tin mức lương.'
                  : 'Ví dụ: Đã rà soát nội dung, chuyển trạng thái theo quyết định vận hành.'
              }
            />

            {selectedNextStatus === 'deleted' && (
              <Typography variant="body2" color="text.secondary">
                Bài đăng bị xóa mềm sẽ bị ẩn khỏi toàn bộ luồng người dùng.
              </Typography>
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleCloseStatusDialog} disabled={updateStatusMutation.isPending}>
            Hủy
          </Button>
          <Button
            variant="contained"
            onClick={handleConfirmStatusUpdate}
            disabled={updateStatusMutation.isPending || !selectedNextStatus || (selectedNextStatus === 'rejected' && !statusReason.trim())}
          >
            {updateStatusMutation.isPending ? 'Đang cập nhật...' : 'Xác nhận'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={appealDialogOpen} onClose={handleCloseAppealDialog} fullWidth maxWidth="sm">
        <DialogTitle>Gửi kháng nghị moderation</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Alert severity="info" sx={{ borderRadius: 2 }}>
              Mô tả rõ lý do vì sao job này cần được xem xét khôi phục.
            </Alert>
            <TextField
              fullWidth
              multiline
              minRows={4}
              label="Lý do kháng nghị *"
              value={appealReason}
              onChange={(event) => setAppealReason(event.target.value)}
              placeholder="Ví dụ: Job đã cập nhật lại nội dung, loại bỏ thông tin gây hiểu nhầm và tuân thủ guideline."
              disabled={createAppealMutation.isPending}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleCloseAppealDialog} disabled={createAppealMutation.isPending}>
            Hủy
          </Button>
          <Button
            variant="contained"
            onClick={handleSubmitAppeal}
            disabled={createAppealMutation.isPending || appealReason.trim().length < 10}
          >
            {createAppealMutation.isPending ? 'Đang gửi...' : 'Gửi kháng nghị'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── AI Suggested Candidates — lazy loaded after main content ── */}
      <Suspense
        fallback={
          <Stack spacing={1.5} sx={{ mt: 3, p: 3 }}>
            {[...Array(3)].map((_, i) => (
              <Stack key={i} direction="row" spacing={1.5} alignItems="center">
                <Skeleton variant="circular" width={40} height={40} />
                <Box sx={{ flex: 1 }}>
                  <Skeleton width="35%" height={20} />
                  <Skeleton width="55%" height={16} />
                </Box>
              </Stack>
            ))}
          </Stack>
        }
      >
        <JobCandidatesSection jobId={id ?? ''} />
      </Suspense>
    </Box>
  );
};

export default JobDetailPage;
