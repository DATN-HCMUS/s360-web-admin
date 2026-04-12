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
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import { notifyError, notifySuccess } from 'utils/notification';
import { parseApiError } from 'shared/api/error';
import { useModerationAppealsQuery } from '../hooks/useModerationAppealsQuery';
import { useReviewModerationAppealMutation } from '../hooks/useModerationMutations';
import type {
  ModerationAppeal,
  ModerationAppealStatus,
  ModerationAppealStatusFilter,
  ReviewModerationAppealInput,
} from '../model/types';

type AppealDecision = ReviewModerationAppealInput['decision'];

const filterLabel = (status: ModerationAppealStatusFilter): string => {
  if (status === 'all') return 'Tất cả';
  if (status === 'pending') return 'Chờ xử lý';
  if (status === 'approved') return 'Đã duyệt';
  return 'Đã từ chối';
};

const statusLabel = (status: ModerationAppealStatus): string => {
  if (status === 'pending') return 'Chờ xử lý';
  if (status === 'approved') return 'Đã duyệt';
  return 'Đã từ chối';
};

const statusColor = (
  status: ModerationAppealStatus,
): 'default' | 'success' | 'warning' | 'error' => {
  if (status === 'approved') return 'success';
  if (status === 'rejected') return 'error';
  return 'warning';
};

const decisionTitle = (decision: AppealDecision): string =>
  decision === 'approve' ? 'Duyệt kháng nghị' : 'Từ chối kháng nghị';

const decisionButtonLabel = (decision: AppealDecision): string =>
  decision === 'approve' ? 'Duyệt' : 'Từ chối';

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

export default function AppealsQueuePage() {
  const [statusFilter, setStatusFilter] = useState<ModerationAppealStatusFilter>('pending');
  const [keyword, setKeyword] = useState('');
  const [selectedAppeal, setSelectedAppeal] = useState<ModerationAppeal | null>(null);
  const [decision, setDecision] = useState<AppealDecision>('approve');
  const [reviewNote, setReviewNote] = useState('');

  const appealsQuery = useModerationAppealsQuery(statusFilter, keyword);
  const reviewAppealMutation = useReviewModerationAppealMutation();

  const appeals = useMemo(
    () => appealsQuery.data?.appeals ?? [],
    [appealsQuery.data?.appeals],
  );

  const openReviewDialog = (
    appeal: ModerationAppeal,
    nextDecision: AppealDecision,
  ) => {
    setSelectedAppeal(appeal);
    setDecision(nextDecision);
    setReviewNote('');
  };

  const closeReviewDialog = () => {
    if (reviewAppealMutation.isPending) return;
    setSelectedAppeal(null);
  };

  const submitReview = () => {
    if (!selectedAppeal) return;

    const trimmedNote = reviewNote.trim();
    if (trimmedNote.length > 0 && trimmedNote.length < 3) {
      notifyError('Ghi chú cần tối thiểu 3 ký tự nếu được nhập.');
      return;
    }

    reviewAppealMutation.mutate(
      {
        appealId: selectedAppeal.id,
        decision,
        note: trimmedNote || undefined,
      },
      {
        onSuccess: () => {
          notifySuccess(
            decision === 'approve'
              ? 'Đã duyệt kháng nghị thành công.'
              : 'Đã từ chối kháng nghị thành công.',
          );
          setSelectedAppeal(null);
        },
        onError: (error: unknown) => {
          const parsed = parseApiError(error, 'Không thể xử lý kháng nghị lúc này.');
          notifyError(parsed.message);
        },
      },
    );
  };

  return (
    <MainCard title="Moderation Appeals Queue">
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2.5 }}>
        <TextField
          select
          label="Trạng thái"
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value as ModerationAppealStatusFilter)
          }
          sx={{ minWidth: 220 }}
        >
          {(['pending', 'approved', 'rejected', 'all'] as const).map((status) => (
            <MenuItem key={status} value={status}>
              {filterLabel(status)}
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

      {appealsQuery.isLoading && (
        <Stack alignItems="center" sx={{ py: 6 }}>
          <CircularProgress />
        </Stack>
      )}

      {appealsQuery.isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          Không thể tải hàng đợi kháng nghị.
        </Alert>
      )}

      {!appealsQuery.isLoading && !appealsQuery.isError && appeals.length === 0 && (
        <Alert severity="info" sx={{ mb: 2 }}>
          Không có kháng nghị nào trong trạng thái đã chọn.
        </Alert>
      )}

      <Stack spacing={2}>
        {appeals.map((appeal) => {
          const isPending = appeal.status === 'pending';

          return (
            <Card key={appeal.id} variant="outlined">
              <CardContent>
                <Stack spacing={1.5}>
                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={1.5}
                    justifyContent="space-between"
                    alignItems={{ sm: 'center' }}
                  >
                    <Stack direction="row" spacing={1.2} alignItems="center" flexWrap="wrap" useFlexGap>
                      <Typography variant="subtitle1" fontWeight={700}>
                        {appeal.jobTitle || 'Untitled job'}
                      </Typography>
                      <Chip
                        size="small"
                        color={statusColor(appeal.status)}
                        label={statusLabel(appeal.status)}
                      />
                    </Stack>
                    <Typography variant="caption" color="text.secondary">
                      Tạo lúc: {formatDateTime(appeal.createdAt)}
                    </Typography>
                  </Stack>

                  <Typography variant="body2" color="text.secondary">
                    Công ty: {appeal.companyName || 'N/A'}
                  </Typography>

                  <Typography variant="body2">
                    Lý do kháng nghị: {appeal.reason}
                  </Typography>

                  {appeal.reviewNote && (
                    <Typography variant="body2" color="text.secondary">
                      Ghi chú review: {appeal.reviewNote}
                    </Typography>
                  )}

                  {appeal.reviewedAt && (
                    <Typography variant="caption" color="text.secondary">
                      Reviewed at: {formatDateTime(appeal.reviewedAt)}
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
                      Approve
                    </Button>
                    <Button
                      variant="outlined"
                      color="error"
                      startIcon={<HighlightOffIcon />}
                      disabled={!isPending || reviewAppealMutation.isPending}
                      onClick={() => openReviewDialog(appeal, 'reject')}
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

      <Dialog open={Boolean(selectedAppeal)} onClose={closeReviewDialog} fullWidth maxWidth="sm">
        <DialogTitle>{decisionTitle(decision)}</DialogTitle>
        <DialogContent>
          <Stack spacing={1.25} sx={{ mt: 0.5 }}>
            <Typography variant="body2" color="text.secondary">
              Job: {selectedAppeal?.jobTitle || 'N/A'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Công ty: {selectedAppeal?.companyName || 'N/A'}
            </Typography>
            <TextField
              label="Ghi chú review (tùy chọn)"
              value={reviewNote}
              onChange={(event) => setReviewNote(event.target.value)}
              multiline
              minRows={3}
              placeholder="Nhập ghi chú để lưu lịch sử moderation"
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={closeReviewDialog} disabled={reviewAppealMutation.isPending}>
            Hủy
          </Button>
          <Button
            variant="contained"
            onClick={submitReview}
            disabled={reviewAppealMutation.isPending}
          >
            {reviewAppealMutation.isPending
              ? 'Đang lưu...'
              : decisionButtonLabel(decision)}
          </Button>
        </DialogActions>
      </Dialog>
    </MainCard>
  );
}
