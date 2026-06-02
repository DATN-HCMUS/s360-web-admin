import PageShell from 'shared/ui/components/PageShell';
import SectionCard from 'shared/ui/components/SectionCard';
import {
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  MenuItem,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import DialogHeader from 'shared/ui/components/DialogHeader';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import { DataEmptyState, DataErrorState, DataLoadingState } from 'shared/ui/components/DataStates';
import { formatDateTimeSafe } from 'shared/formatters/dateTime';
import {
  getAppealDecisionButtonLabel,
  getAppealDecisionTitle,
  getModerationAppealStatusColor,
  getModerationAppealStatusFilterLabel,
  getModerationAppealStatusLabel
} from 'shared/status/moderationAppealStatus';
import type { ModerationAppealStatusFilter } from '../model/types';
import { useAppealsQueuePage } from '../hooks/useAppealsQueuePage';

export default function AppealsQueuePage() {
  const { state, dispatch, appeals, appealsQuery, reviewAppealMutation, openReviewDialog, closeReviewDialog, submitReview } = useAppealsQueuePage();

  return (
    <PageShell
      eyebrow="Kiểm duyệt"
      title="Hàng đợi kháng nghị"
      subtitle="Xử lý kháng nghị từ nhà tuyển dụng bị từ chối."
    >
      <SectionCard>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2.5 }}>
        <TextField
          select
          label="Trạng thái"
          value={state.statusFilter}
          onChange={(event) => dispatch({ type: 'setStatusFilter', payload: event.target.value as ModerationAppealStatusFilter })}
          sx={{ minWidth: 220 }}
        >
          {(['pending', 'approved', 'rejected', 'all'] as const).map((status) => (
            <MenuItem key={status} value={status}>
              {getModerationAppealStatusFilterLabel(status)}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          label="Tìm theo tin tuyển dụng/công ty"
          value={state.keyword}
          onChange={(event) => dispatch({ type: 'setKeyword', payload: event.target.value })}
          sx={{ minWidth: 280 }}
        />
      </Stack>

      {appealsQuery.isLoading && <DataLoadingState message="Đang tải hàng đợi kháng nghị..." sx={{ py: 6 }} />}

      {appealsQuery.isError && (
        <DataErrorState message="Không thể tải hàng đợi kháng nghị." sx={{ p: 0, mb: 2 }} />
      )}

      {!appealsQuery.isLoading && !appealsQuery.isError && appeals.length === 0 && (
        <DataEmptyState message="Không có kháng nghị nào trong trạng thái đã chọn." sx={{ py: 4, mb: 2 }} />
      )}

      <Stack spacing={2}>
        {appeals.map((appeal) => {
          const isPending = appeal.status === 'pending';

          return (
            <Card key={appeal.id} variant="outlined">
              <CardContent>
                <Stack spacing={1.5}>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="space-between" alignItems={{ sm: 'center' }}>
                    <Stack direction="row" spacing={1.2} alignItems="center" flexWrap="wrap" useFlexGap>
                      <Typography variant="subtitle1" fontWeight={700}>
                        {appeal.jobTitle || 'Tin tuyển dụng chưa có tiêu đề'}
                      </Typography>
                      <Chip
                        size="small"
                        color={getModerationAppealStatusColor(appeal.status)}
                        label={getModerationAppealStatusLabel(appeal.status)}
                      />
                    </Stack>
                    <Typography variant="caption" color="text.secondary">
                      Tạo lúc: {formatDateTimeSafe(appeal.createdAt, { fallback: 'Không có' })}
                    </Typography>
                  </Stack>

                  <Typography variant="body2" color="text.secondary">
                    Công ty: {appeal.companyName || 'Không có'}
                  </Typography>

                  <Typography variant="body2">Lý do kháng nghị: {appeal.reason}</Typography>

                  {appeal.reviewNote && (
                    <Typography variant="body2" color="text.secondary">
                      Ghi chú kiểm duyệt: {appeal.reviewNote}
                    </Typography>
                  )}

                  {appeal.reviewedAt && (
                    <Typography variant="caption" color="text.secondary">
                      Đã duyệt lúc: {formatDateTimeSafe(appeal.reviewedAt, { fallback: 'Không có' })}
                    </Typography>
                  )}

                  <Stack direction="row" spacing={1} justifyContent="flex-end">
                    <Button
                      variant="contained"
                      color="success"
                      startIcon={<CheckCircleOutlineIcon />}
                      disabled={!isPending || reviewAppealMutation.isPending}
                      onClick={() => openReviewDialog(appeal, 'approve')}
                    >
                      Duyệt
                    </Button>
                    <Button
                      variant="outlined"
                      color="error"
                      startIcon={<HighlightOffIcon />}
                      disabled={!isPending || reviewAppealMutation.isPending}
                      onClick={() => openReviewDialog(appeal, 'reject')}
                    >
                      Từ chối
                    </Button>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          );
        })}
      </Stack>

      <Dialog open={Boolean(state.selectedAppeal)} onClose={closeReviewDialog} fullWidth maxWidth="sm">
        <DialogHeader
          title={getAppealDecisionTitle(state.decision)}
          subtitle={state.selectedAppeal ? `${state.selectedAppeal.jobTitle} — ${state.selectedAppeal.companyName}` : undefined}
          onClose={closeReviewDialog}
          tone="warning"
        />
        <DialogContent sx={{ pt: 2.5 }}>
          <TextField
            label="Ghi chú kiểm duyệt (tùy chọn)"
            value={state.reviewNote}
            onChange={(event) => dispatch({ type: 'setReviewNote', payload: event.target.value })}
            multiline
            minRows={3}
            placeholder="Nhập ghi chú để lưu lịch sử kiểm duyệt"
            fullWidth
          />
        </DialogContent>
        <Divider />
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={closeReviewDialog} disabled={reviewAppealMutation.isPending}>
            Hủy
          </Button>
          <Button variant="contained" onClick={submitReview} disabled={reviewAppealMutation.isPending}>
            {reviewAppealMutation.isPending ? 'Đang lưu...' : getAppealDecisionButtonLabel(state.decision)}
          </Button>
        </DialogActions>
      </Dialog>
      </SectionCard>
    </PageShell>
  );
}
