import { useMemo, useState } from 'react';
import MainCard from 'components/cards/MainCard';
import {
  Alert,
  Avatar,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import ThumbDownIcon from '@mui/icons-material/ThumbDown';
import BlockIcon from '@mui/icons-material/Block';
import { notifyError, notifySuccess } from 'utils/notification';
import { parseApiError } from 'shared/api/error';
import { useModerateReportMutation } from '../hooks/useModerationMutations';
import { useModerationReportsQuery } from '../hooks/useModerationReportsQuery';
import type {
  ModerationReport,
  ModerationStatus,
  ModerationStatusFilter,
} from '../model/types';

type DecisionStatus = Exclude<ModerationStatus, 'pending'>;

const statusColor = (status: ModerationStatus) => {
  if (status === 'approved') return 'success';
  if (status === 'rejected') return 'error';
  if (status === 'banned') return 'warning';
  return 'default';
};

const statusLabel = (status: ModerationStatusFilter): string => {
  if (status === 'all') return 'Tất cả';
  if (status === 'pending') return 'Chờ duyệt';
  if (status === 'approved') return 'Đã duyệt';
  if (status === 'rejected') return 'Đã từ chối';
  return 'Bị cấm';
};

const decisionLabel = (status: DecisionStatus): string => {
  if (status === 'approved') return 'Duyệt';
  if (status === 'rejected') return 'Từ chối';
  return 'Cấm vĩnh viễn';
};

const previewText = (value: string, max = 220): string =>
  value.length > max ? `${value.slice(0, max)}...` : value;

export default function QueuePage() {
  const [statusFilter, setStatusFilter] = useState<ModerationStatusFilter>('pending');
  const [selectedReport, setSelectedReport] = useState<ModerationReport | null>(null);
  const [decisionStatus, setDecisionStatus] = useState<DecisionStatus>('approved');
  const [decisionReason, setDecisionReason] = useState('');

  const reportsQuery = useModerationReportsQuery(statusFilter);
  const moderateMutation = useModerateReportMutation();

  const reports = useMemo(
    () => reportsQuery.data?.reports ?? [],
    [reportsQuery.data?.reports],
  );

  const openDecisionDialog = (
    report: ModerationReport,
    status: DecisionStatus,
  ) => {
    setSelectedReport(report);
    setDecisionStatus(status);
    setDecisionReason(report.decisionReason ?? '');
  };

  const closeDecisionDialog = () => {
    if (moderateMutation.isPending) return;
    setSelectedReport(null);
  };

  const submitDecision = () => {
    if (!selectedReport) return;

    const reason = decisionReason.trim();
    if (!reason) {
      notifyError('Vui lòng nhập lý do cho quyết định kiểm duyệt.');
      return;
    }

    moderateMutation.mutate(
      {
        reportId: selectedReport.id,
        status: decisionStatus,
        reason,
      },
      {
        onSuccess: () => {
          notifySuccess(`Đã ${decisionLabel(decisionStatus).toLowerCase()} nội dung.`);
          setSelectedReport(null);
        },
        onError: (error: unknown) => {
          const parsed = parseApiError(error, 'Không thể cập nhật quyết định kiểm duyệt.');
          notifyError(parsed.message);
        },
      },
    );
  };

  return (
    <MainCard title="Content Review Queue">
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2.5 }}>
        <TextField
          select
          label="Trạng thái"
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value as ModerationStatusFilter)
          }
          sx={{ minWidth: 220 }}
        >
          {(['pending', 'approved', 'rejected', 'banned', 'all'] as const).map(
            (status) => (
              <MenuItem key={status} value={status}>
                {statusLabel(status)}
              </MenuItem>
            ),
          )}
        </TextField>
      </Stack>

      {reportsQuery.isLoading && (
        <Stack alignItems="center" sx={{ py: 6 }}>
          <CircularProgress />
        </Stack>
      )}

      {reportsQuery.isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          Không thể tải hàng đợi kiểm duyệt.
        </Alert>
      )}

      {!reportsQuery.isLoading && !reportsQuery.isError && reports.length === 0 && (
        <Alert severity="info" sx={{ mb: 2 }}>
          Không có nội dung trong trạng thái đã chọn.
        </Alert>
      )}

      <Stack spacing={2}>
        {reports.map((report) => (
          <Card key={report.id} variant="outlined">
            <CardContent>
              <Grid container spacing={2} alignItems="center">
                <Grid size={{ xs: 12, sm: 8 }}>
                  <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 1 }}>
                    <Avatar>
                      {(report.reporterUserId || 'R').charAt(0).toUpperCase()}
                    </Avatar>
                    <Typography variant="subtitle1" fontWeight={700}>
                      {report.post?.title || 'Untitled post'}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      {new Date(report.createdAt).toLocaleString()}
                    </Typography>
                    <Chip
                      label={statusLabel(report.status)}
                      size="small"
                      color={statusColor(report.status)}
                    />
                  </Stack>

                  <Typography variant="body2" color="text.secondary" sx={{ mb: 0.75 }}>
                    Lý do report: {report.reason}
                  </Typography>

                  <Typography variant="body1">
                    {previewText(report.post?.content || '')}
                  </Typography>

                  {report.decisionReason && (
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      Quyết định trước đó: {report.decisionReason}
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
                      Approve
                    </Button>
                    <Button
                      variant="outlined"
                      color="error"
                      startIcon={<ThumbDownIcon />}
                      onClick={() => openDecisionDialog(report, 'rejected')}
                      disabled={moderateMutation.isPending}
                    >
                      Reject
                    </Button>
                    <Button
                      variant="outlined"
                      color="warning"
                      startIcon={<BlockIcon />}
                      onClick={() => openDecisionDialog(report, 'banned')}
                      disabled={moderateMutation.isPending}
                    >
                      Ban
                    </Button>
                  </Stack>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        ))}
      </Stack>

      <Dialog open={Boolean(selectedReport)} onClose={closeDecisionDialog} fullWidth maxWidth="sm">
        <DialogTitle>
          {selectedReport
            ? `${decisionLabel(decisionStatus)} nội dung`
            : 'Quyết định kiểm duyệt'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {selectedReport && (
              <Alert severity="info">
                Post: {selectedReport.post?.title || 'Untitled post'}
              </Alert>
            )}
            <TextField
              label="Lý do quyết định *"
              value={decisionReason}
              onChange={(event) => setDecisionReason(event.target.value)}
              multiline
              minRows={3}
              placeholder="Nhập lý do để lưu lịch sử moderation"
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={closeDecisionDialog} disabled={moderateMutation.isPending}>
            Hủy
          </Button>
          <Button
            variant="contained"
            onClick={submitDecision}
            disabled={moderateMutation.isPending || !decisionReason.trim()}
          >
            {moderateMutation.isPending ? 'Đang lưu...' : 'Xác nhận'}
          </Button>
        </DialogActions>
      </Dialog>
    </MainCard>
  );
}
