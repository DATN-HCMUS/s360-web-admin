/* eslint-disable no-unused-vars, @typescript-eslint/no-unused-vars */
import { useMemo, useReducer } from 'react';
import { useTranslation } from 'react-i18next';
import PageShell from 'shared/ui/components/PageShell';
import {
  Badge,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import DialogHeader from 'shared/ui/components/DialogHeader';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import RestoreIcon from '@mui/icons-material/Restore';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import SearchIcon from '@mui/icons-material/Search';
import FlagIcon from '@mui/icons-material/Flag';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { DataEmptyState, DataErrorState, DataLoadingState } from 'shared/ui/components/DataStates';
import { notifyError, notifySuccess } from 'utils/notification';
import { parseApiError } from 'shared/api/error';
import { formatDateTimeSafe } from 'shared/formatters/dateTime';
import {
  getJobDecisionLabel,
  getJobDecisionTitle,
  getJobModerationStatusColor,
  getJobModerationStatusFilterLabel,
  getJobModerationStatusLabel,
  jobDecisionRequiresReason
} from 'shared/status/jobModerationStatus';
import { useDebouncedValue } from 'shared/hooks';
import { useModerateJobMutation } from '../hooks/useModerationMutations';
import { useModerationJobsQuery } from '../hooks/useModerationJobsQuery';
import ModerationJobDetailDialog from '../components/ModerationJobDetailDialog';
import type { JobModerationStatusFilter, ModerateJobInput, ModerationJob } from '../model/types';

type JobDecisionStatus = ModerateJobInput['status'];

interface JobsQueueState {
  statusFilter: JobModerationStatusFilter;
  keyword: string;
  selectedJob: ModerationJob | null;
  decisionStatus: JobDecisionStatus;
  decisionReason: string;
  detailJobId: string | null;
}

type JobsQueueAction =
  | { type: 'setStatusFilter'; payload: JobModerationStatusFilter }
  | { type: 'setKeyword'; payload: string }
  | { type: 'openDecisionDialog'; payload: { job: ModerationJob; status: JobDecisionStatus } }
  | { type: 'closeDecisionDialog' }
  | { type: 'setDecisionReason'; payload: string }
  | { type: 'openDetailDialog'; payload: string }
  | { type: 'closeDetailDialog' };

const INITIAL_STATE: JobsQueueState = {
  statusFilter: 'pending_moderation',
  keyword: '',
  selectedJob: null,
  decisionStatus: 'approved',
  decisionReason: '',
  detailJobId: null
};

const jobsQueueReducer = (state: JobsQueueState, action: JobsQueueAction): JobsQueueState => {
  if (action.type === 'setStatusFilter') return { ...state, statusFilter: action.payload };
  if (action.type === 'setKeyword') return { ...state, keyword: action.payload };
  if (action.type === 'openDecisionDialog')
    return { ...state, selectedJob: action.payload.job, decisionStatus: action.payload.status, decisionReason: '' };
  if (action.type === 'closeDecisionDialog') return { ...state, selectedJob: null };
  if (action.type === 'setDecisionReason') return { ...state, decisionReason: action.payload };
  if (action.type === 'openDetailDialog') return { ...state, detailJobId: action.payload };
  if (action.type === 'closeDetailDialog') return { ...state, detailJobId: null };
  return state;
};

export default function JobsQueuePage() {
  const { t } = useTranslation();
  const [state, dispatch] = useReducer(jobsQueueReducer, INITIAL_STATE);
  const debouncedKeyword = useDebouncedValue(state.keyword, 400);

  const jobsQuery = useModerationJobsQuery(state.statusFilter, debouncedKeyword);
  const moderateJobMutation = useModerateJobMutation();
  const jobs = useMemo(() => jobsQuery.data?.jobs ?? [], [jobsQuery.data?.jobs]);

  const openDecisionDialog = (job: ModerationJob, status: JobDecisionStatus) =>
    dispatch({ type: 'openDecisionDialog', payload: { job, status } });
  const closeDecisionDialog = () => {
    if (!moderateJobMutation.isPending) dispatch({ type: 'closeDecisionDialog' });
  };

  const submitDecision = () => {
    if (!state.selectedJob) return;
    const reason = state.decisionReason.trim();
    if (jobDecisionRequiresReason(state.decisionStatus) && reason.length < 10) {
      notifyError(t('mod.jobsQueue.dialogReasonRequired', 'Lý do bắt buộc và phải có tối thiểu 10 ký tự.'));
      return;
    }
    moderateJobMutation.mutate(
      { jobId: state.selectedJob.id, status: state.decisionStatus, reason: reason || undefined },
      {
        onSuccess: () => {
          notifySuccess(
            t('mod.jobsQueue.notify.decisionSuccess', 'Đã {{action}} tin tuyển dụng.', {
              action: getJobDecisionLabel(state.decisionStatus)
            })
          );
          dispatch({ type: 'closeDecisionDialog' });
        },
        onError: (error: unknown) => {
          const parsed = parseApiError(error, t('mod.jobsQueue.notify.decisionError', 'Không thể cập nhật quyết định.'));
          notifyError(parsed.message);
        }
      }
    );
  };

  return (
    <PageShell
      eyebrow={t('mod.jobsQueue.eyebrow', 'Tin tuyển dụng')}
      title={t('mod.jobsQueue.title', 'Hàng đợi kiểm duyệt')}
      subtitle={t('mod.jobsQueue.subtitle', 'Duyệt và kiểm soát chất lượng tin đăng.')}
    >
      <Paper variant="outlined" sx={{ p: 2, mb: 2, borderRadius: 3 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'center' }}>
          <Select
            size="small"
            value={state.statusFilter}
            onChange={(e) => dispatch({ type: 'setStatusFilter', payload: e.target.value as JobModerationStatusFilter })}
            sx={{ minWidth: 200 }}
          >
            {(['pending_moderation', 'hidden_by_report', 'active', 'rejected', 'deleted', 'all'] as const).map((s) => (
              <MenuItem key={s} value={s}>
                {getJobModerationStatusFilterLabel(s)}
              </MenuItem>
            ))}
          </Select>
          <TextField
            size="small"
            placeholder={t('mod.jobsQueue.searchPlaceholder', 'Tìm theo tiêu đề / công ty...')}
            value={state.keyword}
            onChange={(e) => dispatch({ type: 'setKeyword', payload: e.target.value })}
            sx={{ flex: 1 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" sx={{ color: 'text.disabled' }} />
                </InputAdornment>
              )
            }}
          />
          <Chip
            label={t('mod.jobsQueue.jobCount', '{{count}} tin', { count: jobs.length })}
            size="small"
            variant="outlined"
            sx={{ fontWeight: 600 }}
          />
        </Stack>
      </Paper>

      {jobsQuery.isLoading && <DataLoadingState message={t('mod.jobsQueue.loading', 'Đang tải hàng đợi...')} sx={{ py: 6 }} />}
      {jobsQuery.isError && <DataErrorState message={t('mod.jobsQueue.loadError', 'Không thể tải hàng đợi kiểm duyệt.')} sx={{ mb: 2 }} />}

      {!jobsQuery.isLoading && !jobsQuery.isError && (
        <Paper variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden' }}>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: 'action.hover' }}>
                  <TableCell sx={{ fontWeight: 700, width: 40 }}>{t('mod.jobsQueue.colIndex', '#')}</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>{t('mod.jobsQueue.colTitle', 'Tin tuyển dụng')}</TableCell>
                  <TableCell sx={{ fontWeight: 700, width: 140 }}>{t('mod.jobsQueue.colStatus', 'Trạng thái')}</TableCell>
                  <TableCell sx={{ fontWeight: 700, width: 130 }} align="center">
                    {t('mod.jobsQueue.colApplyCount', 'Ứng tuyển / BC')}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, width: 140 }}>{t('mod.jobsQueue.colDeadline', 'Hạn nộp')}</TableCell>
                  <TableCell sx={{ fontWeight: 700, width: 150 }}>{t('mod.jobsQueue.colUpdatedAt', 'Cập nhật')}</TableCell>
                  <TableCell sx={{ fontWeight: 700, width: 160 }} align="right">
                    {t('mod.jobsQueue.colActions', 'Thao tác')}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {jobs.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7}>
                      <DataEmptyState message={t('mod.jobsQueue.noJobs', 'Không có tin tuyển dụng nào.')} sx={{ py: 4 }} />
                    </TableCell>
                  </TableRow>
                )}
                {jobs.map((job, idx) => {
                  const isPending = job.status === 'pending_moderation';
                  const isHidden = job.status === 'hidden_by_report';
                  const canDelete = isPending || isHidden;
                  const fallbackNone = t('mod.jobsQueue.fallbackNone', 'Không có');
                  return (
                    <TableRow key={job.id} hover sx={{ verticalAlign: 'middle' }}>
                      <TableCell>
                        <Typography variant="caption" color="text.disabled">
                          {idx + 1}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600} sx={{ lineHeight: 1.3 }}>
                          {job.title || t('mod.jobsQueue.noTitle', 'Chưa có tiêu đề')}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {job.companyName || '—'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={getJobModerationStatusLabel(job.status)}
                          color={getJobModerationStatusColor(job.status)}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Stack direction="row" spacing={1} justifyContent="center" alignItems="center">
                          <Typography variant="body2">{job.applyCount}</Typography>
                          {job.submittedReportCount > 0 && (
                            <Tooltip title={t('mod.jobsQueue.reportCount', '{{count}} báo cáo', { count: job.submittedReportCount })}>
                              <Badge badgeContent={job.submittedReportCount} color="warning" max={99}>
                                <FlagIcon fontSize="small" color="warning" />
                              </Badge>
                            </Tooltip>
                          )}
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                          {formatDateTimeSafe(job.deadline, { fallback: fallbackNone })}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                          {formatDateTimeSafe(job.updatedAt, { fallback: fallbackNone })}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                          <Tooltip title={t('mod.jobsQueue.tooltipViewDetail', 'Xem chi tiết')}>
                            <IconButton size="small" onClick={() => dispatch({ type: 'openDetailDialog', payload: job.id })}>
                              <InfoOutlinedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          {isPending && (
                            <Tooltip title={t('mod.jobsQueue.tooltipApprove', 'Duyệt')}>
                              <IconButton
                                size="small"
                                color="success"
                                onClick={() => openDecisionDialog(job, 'approved')}
                                disabled={moderateJobMutation.isPending}
                              >
                                <CheckCircleOutlineIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          {isHidden && (
                            <Tooltip title={t('mod.jobsQueue.tooltipRestore', 'Khôi phục')}>
                              <IconButton
                                size="small"
                                color="info"
                                onClick={() => openDecisionDialog(job, 'restored')}
                                disabled={moderateJobMutation.isPending}
                              >
                                <RestoreIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          {isPending && (
                            <Tooltip title={t('mod.jobsQueue.tooltipReject', 'Từ chối')}>
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => openDecisionDialog(job, 'rejected')}
                                disabled={moderateJobMutation.isPending}
                              >
                                <CancelOutlinedIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          {canDelete && (
                            <Tooltip title={t('mod.jobsQueue.tooltipDelete', 'Xóa')}>
                              <IconButton
                                size="small"
                                color="warning"
                                onClick={() => openDecisionDialog(job, 'deleted')}
                                disabled={moderateJobMutation.isPending}
                              >
                                <DeleteOutlineIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      <Dialog open={Boolean(state.selectedJob)} onClose={closeDecisionDialog} fullWidth maxWidth="sm">
        <DialogHeader
          title={getJobDecisionTitle(state.decisionStatus)}
          subtitle={state.selectedJob?.title}
          onClose={closeDecisionDialog}
          tone="warning"
        />
        <DialogContent sx={{ pt: 2.5 }}>
          <TextField
            label={
              jobDecisionRequiresReason(state.decisionStatus)
                ? t('mod.jobsQueue.dialogReasonLabelRequired', 'Lý do (bắt buộc, tối thiểu 10 ký tự)')
                : t('mod.jobsQueue.dialogReasonLabelOptional', 'Lý do (không bắt buộc)')
            }
            value={state.decisionReason}
            onChange={(e) => dispatch({ type: 'setDecisionReason', payload: e.target.value })}
            required={jobDecisionRequiresReason(state.decisionStatus)}
            multiline
            minRows={3}
            autoFocus={jobDecisionRequiresReason(state.decisionStatus)}
            placeholder={t('mod.jobsQueue.dialogReasonPlaceholder', 'Nhập lý do')}
            fullWidth
          />
        </DialogContent>
        <Divider />
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={closeDecisionDialog} disabled={moderateJobMutation.isPending}>
            {t('mod.jobsQueue.dialogCancel', 'Hủy')}
          </Button>
          <Button
            variant="contained"
            onClick={submitDecision}
            disabled={
              moderateJobMutation.isPending || (jobDecisionRequiresReason(state.decisionStatus) && state.decisionReason.trim().length < 10)
            }
          >
            {moderateJobMutation.isPending
              ? t('mod.jobsQueue.dialogSubmitting', 'Đang lưu...')
              : t('mod.jobsQueue.dialogConfirm', 'Xác nhận')}
          </Button>
        </DialogActions>
      </Dialog>

      <ModerationJobDetailDialog jobId={state.detailJobId} onClose={() => dispatch({ type: 'closeDetailDialog' })} />
    </PageShell>
  );
}
