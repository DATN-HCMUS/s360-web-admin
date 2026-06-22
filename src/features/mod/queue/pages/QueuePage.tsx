/* eslint-disable no-unused-vars, @typescript-eslint/no-unused-vars */
import { useTranslation } from 'react-i18next';
import PageShell from 'shared/ui/components/PageShell';
import SectionCard from 'shared/ui/components/SectionCard';
import { Alert, Avatar, Button, Card, CardContent, Chip, Grid, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { ModerationDecisionDialog } from '../components/ModerationDecisionDialog';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import ThumbDownIcon from '@mui/icons-material/ThumbDown';
import BlockIcon from '@mui/icons-material/Block';
import { DataEmptyState, DataErrorState, DataLoadingState } from 'shared/ui/components/DataStates';
import type { ModerationStatusFilter } from '../model/types';
import {
  getModerationReportStatusColor,
  getModerationReportStatusFilterLabel,
  getModerationReportStatusLabel
} from 'shared/status/moderationReportStatus';
import { useQueuePage, previewText } from '../hooks/useQueuePage';

export default function QueuePage() {
  const { t } = useTranslation();
  const { state, dispatch, reports, reportsQuery, moderateMutation, openDecisionDialog, closeDecisionDialog, submitDecision } =
    useQueuePage();

  return (
    <PageShell
      eyebrow={t('mod.queue.eyebrow', 'Kiểm duyệt cộng đồng')}
      title={t('mod.queue.title', 'Hàng đợi kiểm duyệt')}
      subtitle={t('mod.queue.subtitle', 'Xét duyệt các báo cáo nội dung đang chờ xử lý.')}
    >
      <SectionCard>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2.5 }}>
          <TextField
            select
            label={t('mod.queue.statusFilter', 'Trạng thái')}
            value={state.statusFilter}
            onChange={(event) => dispatch({ type: 'setStatusFilter', payload: event.target.value as ModerationStatusFilter })}
            sx={{ minWidth: 220 }}
          >
            {(['pending', 'approved', 'rejected', 'banned', 'all'] as const).map((status) => (
              <MenuItem key={status} value={status}>
                {getModerationReportStatusFilterLabel(status)}
              </MenuItem>
            ))}
          </TextField>
        </Stack>

        {reportsQuery.isLoading && <DataLoadingState message={t('mod.queue.loading', 'Đang tải hàng đợi kiểm duyệt...')} sx={{ py: 6 }} />}

        {reportsQuery.isError && (
          <DataErrorState message={t('mod.queue.loadError', 'Không thể tải hàng đợi kiểm duyệt.')} sx={{ p: 0, mb: 2 }} />
        )}

        {!reportsQuery.isLoading && !reportsQuery.isError && reports.length === 0 && (
          <DataEmptyState message={t('mod.queue.noReports', 'Không có nội dung trong trạng thái đã chọn.')} sx={{ py: 4, mb: 2 }} />
        )}

        <Stack spacing={2}>
          {reports.map((report) => (
            <Card key={report.id} variant="outlined">
              <CardContent>
                <Grid container spacing={2} alignItems="center">
                  <Grid size={{ xs: 12, sm: 8 }}>
                    <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 1 }}>
                      <Avatar>{(report.reporterUserId || 'R').charAt(0).toUpperCase()}</Avatar>
                      <Typography variant="subtitle1" fontWeight={700}>
                        {report.post?.title || t('mod.queue.noTitle', 'Bài viết chưa có tiêu đề')}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {new Date(report.createdAt).toLocaleString()}
                      </Typography>
                      <Chip
                        label={getModerationReportStatusLabel(report.status)}
                        size="small"
                        color={getModerationReportStatusColor(report.status)}
                      />
                    </Stack>

                    <Typography variant="body2" color="text.secondary" sx={{ mb: 0.75 }}>
                      {t('mod.queue.reportReasonLabel', 'Lý do báo cáo')}: {report.reason}
                    </Typography>

                    <Typography variant="body1">{previewText(report.post?.content || '')}</Typography>

                    {report.decisionReason && (
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        {t('mod.queue.previousDecisionLabel', 'Quyết định trước đó')}: {report.decisionReason}
                      </Typography>
                    )}
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                      <Button
                        variant="contained"
                        color="success"
                        startIcon={<ThumbUpIcon />}
                        onClick={() => openDecisionDialog(report, 'approved')}
                        disabled={moderateMutation.isPending}
                      >
                        {t('mod.queue.approve', 'Duyệt')}
                      </Button>
                      <Button
                        variant="outlined"
                        color="error"
                        startIcon={<ThumbDownIcon />}
                        onClick={() => openDecisionDialog(report, 'rejected')}
                        disabled={moderateMutation.isPending}
                      >
                        {t('mod.queue.reject', 'Từ chối')}
                      </Button>
                      <Button
                        variant="outlined"
                        color="warning"
                        startIcon={<BlockIcon />}
                        onClick={() => openDecisionDialog(report, 'banned')}
                        disabled={moderateMutation.isPending}
                      >
                        {t('mod.queue.ban', 'Cấm')}
                      </Button>
                    </Stack>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          ))}
        </Stack>

        <ModerationDecisionDialog
          selectedReport={state.selectedReport}
          decisionStatus={state.decisionStatus}
          decisionReason={state.decisionReason}
          isPending={moderateMutation.isPending}
          onClose={closeDecisionDialog}
          onSubmit={submitDecision}
          onReasonChange={(reason) => dispatch({ type: 'setDecisionReason', payload: reason })}
        />
      </SectionCard>
    </PageShell>
  );
}
