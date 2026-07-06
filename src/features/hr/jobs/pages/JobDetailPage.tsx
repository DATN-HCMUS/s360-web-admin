/* eslint-disable no-unused-vars, @typescript-eslint/no-unused-vars */
import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import {
  Alert,
  Badge,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  Grid,
  MenuItem,
  Stack,
  Tab,
  Tabs,
  TextField
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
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
import DialogHeader from 'shared/ui/components/DialogHeader';
import { DataErrorState } from 'shared/ui/components/DataStates';
import {
  JobAiSummaryPanel,
  JobCandidatesTab,
  JobDetailHeader,
  JobDetailSidebar,
  JobDetailSkeleton,
  JobModerationLogsPanel,
  JobRichTextSection,
  JobScreeningQuestionsPanel,
  JobStatCard
} from '../components';
import { formatDate } from '../utils/formatters';
import { LIFECYCLE_STATUS_META } from '../model/jobLifecycle';
import { useJobDetailPage } from '../hooks/useJobDetailPage';
import type { HrJobLifecycleStatus } from '../model/types';

const TabPanel = ({ children, value, index }: { children?: React.ReactNode; value: number; index: number }) => (
  <Box role="tabpanel" hidden={value !== index} sx={{ pt: 3 }}>
    {value === index && children}
  </Box>
);

const JobDetailPage = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const { id } = useParams<{ id: string }>();
  const {
    job,
    isLoading,
    isError,
    activeTab,
    setActiveTab,
    statusDialogOpen,
    selectedNextStatus,
    setSelectedNextStatus,
    statusReason,
    setStatusReason,
    appealDialogOpen,
    appealReason,
    setAppealReason,
    currentLifecycleStatus,
    availableTransitions,
    canUpdateLifecycle,
    canCreateAppeal,
    canPublishNow,
    deleteJobMutation,
    duplicateJobMutation,
    publishNowMutation,
    updateStatusMutation,
    createAppealMutation,
    handleBack,
    handleEdit,
    handleDuplicate,
    handleDelete,
    handleOpenStatusDialog,
    handleCloseStatusDialog,
    handleConfirmStatusUpdate,
    handlePublishNow,
    handleOpenAppealDialog,
    handleCloseAppealDialog,
    handleSubmitAppeal,
    handleRegenerateAiSummary,
    regenerateAiSummaryMutation
  } = useJobDetailPage(id ?? '');

  const getLocalizedTransitionLabel = (from: HrJobLifecycleStatus, to: HrJobLifecycleStatus) => {
    if (from === 'draft' && to === 'pending_moderation') return t('job.jobTransition.submitForReview', 'Gửi duyệt');
    if (from === 'rejected' && to === 'pending_moderation') return t('job.jobTransition.resubmitForReview', 'Gửi duyệt lại');
    switch (to) {
      case 'active':
        return t('job.jobTransition.approveAndPublish', 'Duyệt và kích hoạt');
      case 'rejected':
        return t('job.jobTransition.reject', 'Từ chối công việc');
      case 'closed':
        return t('job.jobTransition.close', 'Đóng công việc');
      case 'deleted':
        return t('job.jobTransition.delete', 'Xóa công việc');
      default:
        return t('job.jobTransition.changeTo', 'Chuyển sang {{status}}', {
          status: t('job.jobStatus.' + to, LIFECYCLE_STATUS_META[to]?.label ?? to)
        });
    }
  };

  if (isLoading) return <JobDetailSkeleton />;
  if (isError || !job) {
    return (
      <Box>
        <Button onClick={handleBack} sx={{ mb: 3, textTransform: 'none' }}>
          {t('hr.jobDetail.backList', 'Quay lại danh sách')}
        </Button>
        <DataErrorState message={t('hr.jobDetail.loadError', 'Không thể tải thông tin việc làm. Vui lòng thử lại sau.')} sx={{ p: 0 }} />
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
        lifecycleStatusLabel={t(
          'job.jobStatus.' + currentLifecycleStatus,
          LIFECYCLE_STATUS_META[currentLifecycleStatus]?.label ?? currentLifecycleStatus
        )}
        lifecycleStatusColor={LIFECYCLE_STATUS_META[currentLifecycleStatus]?.color ?? 'default'}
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
                {t('hr.jobDetail.deletedAppealAction', 'Gửi kháng nghị')}
              </Button>
            ) : undefined
          }
        >
          {canCreateAppeal
            ? t('hr.jobDetail.deletedAppealHint', 'Công việc đã bị kiểm duyệt xóa. Bạn có thể gửi kháng nghị.')
            : t('hr.jobDetail.deletedInfoHint', 'Công việc đang ở trạng thái đã xóa.')}
        </Alert>
      )}

      <Stack direction="row" spacing={2} sx={{ mb: 3 }} flexWrap="wrap">
        <JobStatCard
          icon={<PeopleAlt />}
          label={t('hr.jobDetail.statCandidates', 'Ứng viên')}
          value={job.applyCount ?? 0}
          color={theme.palette.primary.main}
        />
        <JobStatCard
          icon={<TrendingUp />}
          label={t('hr.jobDetail.statDaysLeft', 'Ngày còn lại')}
          value={daysUntilDeadline > 0 ? daysUntilDeadline : 0}
          color={daysUntilDeadline < 7 ? theme.palette.error.main : theme.palette.success.main}
        />
        <JobStatCard
          icon={<CalendarToday />}
          label={t('hr.jobDetail.statPostedDate', 'Đăng ngày')}
          value={formatDate(job.createdAt)}
          color={theme.palette.info.main}
        />
      </Stack>

      <Box
        sx={{ borderRadius: 3, border: `1px solid ${alpha(theme.palette.divider, 0.6)}`, overflow: 'hidden', bgcolor: 'background.paper' }}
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
          <Tab icon={<InfoOutlined sx={{ fontSize: 18 }} />} iconPosition="start" label={t('hr.jobDetail.tabInfo', 'Thông tin')} />
          <Tab
            icon={<ChecklistRtl sx={{ fontSize: 18 }} />}
            iconPosition="start"
            label={t('hr.jobDetail.tabQuestions', 'Câu hỏi sàng lọc')}
            disabled={job.applicationMethod === 'email' || job.applicationMethod === 'external'}
          />
          <Tab
            icon={<ManageHistory sx={{ fontSize: 18 }} />}
            iconPosition="start"
            label={t('hr.jobDetail.tabModerationHistory', 'Lịch sử duyệt')}
          />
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
            label={t('hr.jobDetail.tabCandidates', 'Ứng viên')}
          />
        </Tabs>
        <Box sx={{ p: 3 }}>
          <TabPanel value={activeTab} index={0}>
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, md: 8 }}>
                <Stack spacing={3}>
                  <JobAiSummaryPanel
                    job={job}
                    onRegenerate={handleRegenerateAiSummary}
                    isRegenerating={regenerateAiSummaryMutation.isPending}
                  />
                  <JobRichTextSection
                    title={t('hr.jobDetail.sectionDesc', 'Mô tả công việc')}
                    html={job.description}
                    icon={<BusinessCenter sx={{ fontSize: 20 }} />}
                  />
                  <JobRichTextSection
                    title={t('hr.jobDetail.sectionRequirements', 'Yêu cầu ứng viên')}
                    html={job.requirements}
                    icon={<WorkOutline sx={{ fontSize: 20 }} />}
                  />
                  <JobRichTextSection
                    title={t('hr.jobDetail.sectionBenefits', 'Quyền lợi')}
                    html={job.benefits}
                    icon={<CheckCircle sx={{ fontSize: 20 }} />}
                  />
                </Stack>
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <JobDetailSidebar job={job} />
              </Grid>
            </Grid>
          </TabPanel>
          <TabPanel value={activeTab} index={1}>
            {id && (job.applicationMethod === 'email' || job.applicationMethod === 'external') ? (
              <Alert severity="info" sx={{ borderRadius: 2 }}>
                {t('hr.jobDetail.screeningUnavailable', 'Câu hỏi sàng lọc không khả dụng với phương thức này.')}
              </Alert>
            ) : (
              id && <JobScreeningQuestionsPanel jobId={id} />
            )}
          </TabPanel>
          <TabPanel value={activeTab} index={2}>
            {id && <JobModerationLogsPanel jobId={id} />}
          </TabPanel>
          <TabPanel value={activeTab} index={3}>
            {id && <JobCandidatesTab jobId={id} />}
          </TabPanel>
        </Box>
      </Box>

      <Dialog open={statusDialogOpen} onClose={handleCloseStatusDialog} fullWidth maxWidth="sm">
        <DialogHeader title={t('hr.jobDetail.statusDialogTitle', 'Cập nhật trạng thái công việc')} onClose={handleCloseStatusDialog} />
        <DialogContent sx={{ pt: 2.5 }}>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Alert severity="info" sx={{ borderRadius: 2 }}>
              {t('hr.jobDetail.currentStatusLabel', 'Trạng thái hiện tại')}:{' '}
              <strong>
                {t(
                  'job.jobStatus.' + currentLifecycleStatus,
                  LIFECYCLE_STATUS_META[currentLifecycleStatus]?.label ?? currentLifecycleStatus
                )}
              </strong>
            </Alert>
            <TextField
              select
              fullWidth
              label={t('hr.jobDetail.actionLabel', 'Hành động')}
              value={selectedNextStatus}
              onChange={(e) => setSelectedNextStatus(e.target.value as HrJobLifecycleStatus)}
            >
              {availableTransitions.map((s) => (
                <MenuItem key={s} value={s}>
                  {getLocalizedTransitionLabel(currentLifecycleStatus, s)}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              fullWidth
              label={
                selectedNextStatus === 'rejected'
                  ? t('hr.jobDetail.rejectReasonLabel', 'Lý do từ chối *')
                  : t('hr.jobDetail.reasonOptionalLabel', 'Lý do (tùy chọn)')
              }
              value={statusReason}
              onChange={(e) => setStatusReason(e.target.value)}
              multiline
              minRows={3}
            />
          </Stack>
        </DialogContent>
        <Divider />
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={handleCloseStatusDialog} disabled={updateStatusMutation.isPending}>
            {t('hr.jobDetail.cancel', 'Hủy')}
          </Button>
          <Button
            variant="contained"
            onClick={handleConfirmStatusUpdate}
            disabled={updateStatusMutation.isPending || !selectedNextStatus || (selectedNextStatus === 'rejected' && !statusReason.trim())}
          >
            {updateStatusMutation.isPending ? t('hr.jobDetail.updating', 'Đang cập nhật...') : t('hr.jobDetail.confirm', 'Xác nhận')}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={appealDialogOpen} onClose={handleCloseAppealDialog} fullWidth maxWidth="sm">
        <DialogHeader
          title={t('hr.jobDetail.appealDialogTitle', 'Gửi kháng nghị kiểm duyệt')}
          onClose={handleCloseAppealDialog}
          tone="warning"
        />
        <DialogContent sx={{ pt: 2.5 }}>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Alert severity="info" sx={{ borderRadius: 2 }}>
              {t('hr.jobDetail.appealHint', 'Mô tả rõ lý do vì sao công việc cần được xem xét khôi phục.')}
            </Alert>
            <TextField
              fullWidth
              multiline
              minRows={4}
              label={t('hr.jobDetail.appealReasonLabel', 'Lý do kháng nghị *')}
              value={appealReason}
              onChange={(e) => setAppealReason(e.target.value)}
              disabled={createAppealMutation.isPending}
            />
          </Stack>
        </DialogContent>
        <Divider />
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={handleCloseAppealDialog} disabled={createAppealMutation.isPending}>
            {t('hr.jobDetail.cancel', 'Hủy')}
          </Button>
          <Button
            variant="contained"
            onClick={handleSubmitAppeal}
            disabled={createAppealMutation.isPending || appealReason.trim().length < 10}
          >
            {createAppealMutation.isPending
              ? t('hr.jobDetail.submitting', 'Đang gửi...')
              : t('hr.jobDetail.submitAppeal', 'Gửi kháng nghị')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default JobDetailPage;
