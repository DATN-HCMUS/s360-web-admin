import { useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Drawer,
  IconButton,
  InputAdornment,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { Search, Close, CheckCircleOutline, CancelOutlined } from '@mui/icons-material';
import { useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { notifyError, notifySuccess } from 'utils/notification';
import { parseApiError } from 'shared/api/error';
import { useManagedClubs, useMemberRequests, useApproveRequest, useRejectRequest } from '../index';
import type { AdminMemberRequest, MemberRequestStatus } from '../model/types';

type TabStatus = 'all' | MemberRequestStatus;

const formatDate = (value: string) => new Date(value).toLocaleString('vi-VN');

export default function MemberRequestsPage({ clubId: clubIdProp }: { clubId?: string } = {}) {
  const { t } = useTranslation();
  const { clubId: clubIdParam } = useParams<{ clubId?: string }>();
  const [searchParams] = useSearchParams();
  const defaultRequestId = searchParams.get('requestId');

  const { data: clubs = [] } = useManagedClubs();
  const activeClubId = clubIdProp || clubIdParam || clubs[0]?.id || '';

  const [tab, setTab] = useState<TabStatus>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [selectedRequest, setSelectedRequest] = useState<AdminMemberRequest | null>(null);
  const [rejectDialog, setRejectDialog] = useState<{ request: AdminMemberRequest } | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [panelOpen, setPanelOpen] = useState(!!defaultRequestId);

  const baseFilters = { search: search.trim() || undefined, page, pageSize };

  const {
    data: pendingResult,
    isLoading: pendingLoading,
    isError: pendingError
  } = useMemberRequests(activeClubId, { ...baseFilters, status: 'pending' });
  const {
    data: approvedResult,
    isLoading: approvedLoading,
    isError: approvedError
  } = useMemberRequests(activeClubId, { ...baseFilters, status: 'approved' });
  const {
    data: rejectedResult,
    isLoading: rejectedLoading,
    isError: rejectedError
  } = useMemberRequests(activeClubId, { ...baseFilters, status: 'rejected' });

  const approveMutation = useApproveRequest(activeClubId);
  const rejectMutation = useRejectRequest(activeClubId);

  const activeResult = tab === 'pending' ? pendingResult : tab === 'approved' ? approvedResult : tab === 'rejected' ? rejectedResult : null;

  const rows =
    tab === 'all'
      ? [...(pendingResult?.data ?? []), ...(approvedResult?.data ?? []), ...(rejectedResult?.data ?? [])]
      : (activeResult?.data ?? []);

  const total =
    tab === 'all' ? (pendingResult?.total ?? 0) + (approvedResult?.total ?? 0) + (rejectedResult?.total ?? 0) : (activeResult?.total ?? 0);

  const isLoading =
    tab === 'all'
      ? pendingLoading || approvedLoading || rejectedLoading
      : tab === 'pending'
        ? pendingLoading
        : tab === 'approved'
          ? approvedLoading
          : rejectedLoading;

  const isError =
    tab === 'all'
      ? pendingError || approvedError || rejectedError
      : tab === 'pending'
        ? pendingError
        : tab === 'approved'
          ? approvedError
          : rejectedError;

  const STATUS_TABS: Array<{ key: TabStatus; label: string }> = [
    { key: 'all', label: t('clubManager.memberRequests.tabs.all') },
    { key: 'pending', label: t('clubManager.memberRequests.tabs.pending') },
    { key: 'approved', label: t('clubManager.memberRequests.tabs.approved') },
    { key: 'rejected', label: t('clubManager.memberRequests.tabs.rejected') }
  ];

  const counts = {
    pending: pendingLoading ? undefined : (pendingResult?.total ?? 0),
    approved: approvedLoading ? undefined : (approvedResult?.total ?? 0),
    rejected: rejectedLoading ? undefined : (rejectedResult?.total ?? 0),
    get all() {
      if (this.pending === undefined || this.approved === undefined || this.rejected === undefined) return undefined;
      return this.pending + this.approved + this.rejected;
    }
  };

  const handleViewRequest = (req: AdminMemberRequest) => {
    setSelectedRequest(req);
    setPanelOpen(true);
  };

  const handleApprove = async (req: AdminMemberRequest) => {
    try {
      await approveMutation.mutateAsync({ requestId: req.id });
      notifySuccess(t('clubManager.memberRequests.success.approved'));
      if (selectedRequest?.id === req.id) setPanelOpen(false);
    } catch (error) {
      notifyError(parseApiError(error, t('clubManager.memberRequests.errors.approveFailed')).message);
    }
  };

  const handleOpenReject = (req: AdminMemberRequest) => {
    setRejectDialog({ request: req });
    setRejectReason('');
  };

  const handleConfirmReject = async () => {
    if (!rejectDialog) return;
    try {
      await rejectMutation.mutateAsync({ requestId: rejectDialog.request.id, reason: rejectReason.trim() || undefined });
      notifySuccess(t('clubManager.memberRequests.success.rejected'));
      setRejectDialog(null);
      if (selectedRequest?.id === rejectDialog.request.id) setPanelOpen(false);
    } catch (error) {
      notifyError(parseApiError(error, t('clubManager.memberRequests.errors.rejectFailed')).message);
    }
  };

  const statusColor = (status: string) => (status === 'approved' ? 'success' : status === 'rejected' ? 'error' : 'warning');

  return (
    <Stack spacing={3} sx={{ pt: 2 }}>
      <Stack>
        <Typography variant="h3" fontWeight={700}>
          {t('clubManager.memberRequests.title')}
        </Typography>
        <Typography color="text.secondary">{t('clubManager.memberRequests.subtitle')}</Typography>
      </Stack>

      {/* Filter tabs + search */}
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ md: 'center' }}>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {STATUS_TABS.map((tb) => (
            <Chip
              key={tb.key}
              label={counts[tb.key] === undefined ? tb.label : `${tb.label} (${counts[tb.key]})`}
              clickable
              color={tab === tb.key ? 'primary' : 'default'}
              variant={tab === tb.key ? 'filled' : 'outlined'}
              onClick={() => {
                setTab(tb.key);
                setPage(0);
              }}
              sx={{ fontWeight: tab === tb.key ? 700 : 500 }}
            />
          ))}
        </Stack>
        <TextField
          size="small"
          placeholder={t('clubManager.memberRequests.search')}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(0);
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search sx={{ color: 'text.secondary', fontSize: 18 }} />
              </InputAdornment>
            )
          }}
          sx={{ minWidth: 280 }}
        />
      </Stack>

      {isLoading && (
        <Stack alignItems="center" sx={{ py: 6 }}>
          <CircularProgress />
        </Stack>
      )}

      {isError && <Alert severity="error">{t('clubManager.memberRequests.errors.loadFailed')}</Alert>}

      {!isLoading && rows.length === 0 && <Alert severity="info">{t('clubManager.memberRequests.empty')}</Alert>}

      {!isLoading && rows.length > 0 && (
        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <Box sx={{ overflowX: 'auto' }}>
            <Table>
              <TableHead>
                <TableRow
                  sx={{
                    '& th': {
                      fontWeight: 700,
                      fontSize: '0.75rem',
                      textTransform: 'uppercase',
                      color: 'text.secondary',
                      bgcolor: 'action.hover'
                    }
                  }}
                >
                  <TableCell>{t('clubManager.memberRequests.table.applicant')}</TableCell>
                  <TableCell>{t('clubManager.memberRequests.table.university')}</TableCell>
                  <TableCell>{t('clubManager.memberRequests.table.submitted')}</TableCell>
                  <TableCell>{t('clubManager.memberRequests.table.status')}</TableCell>
                  <TableCell align="right">{t('clubManager.memberRequests.table.actions')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((req) => (
                  <TableRow key={req.id} hover sx={{ cursor: 'pointer', '& td': { py: 1.5 } }} onClick={() => handleViewRequest(req)}>
                    <TableCell>
                      <Stack direction="row" alignItems="center" spacing={1.5}>
                        <Avatar src={req.user.avatarUrl ?? undefined} sx={{ width: 36, height: 36 }}>
                          {req.user.fullName.charAt(0)}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" fontWeight={600}>
                            {req.user.fullName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {req.user.email}
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {req.user.university ?? t('clubManager.memberRequests.naFallback')}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {formatDate(req.submittedAt)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={t(`clubManager.memberRequests.status.${req.status}`)}
                        color={statusColor(req.status) as 'success' | 'error' | 'warning'}
                      />
                    </TableCell>
                    <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                      {req.status === 'pending' && (
                        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                          <Tooltip title={t('clubManager.memberRequests.actions.approve')}>
                            <IconButton
                              size="small"
                              color="success"
                              onClick={() => handleApprove(req)}
                              disabled={approveMutation.isPending}
                            >
                              <CheckCircleOutline fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title={t('clubManager.memberRequests.actions.reject')}>
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleOpenReject(req)}
                              disabled={rejectMutation.isPending}
                            >
                              <CancelOutlined fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Button size="small" variant="outlined" onClick={() => handleViewRequest(req)}>
                            {t('clubManager.memberRequests.actions.review')}
                          </Button>
                        </Stack>
                      )}
                      {req.status !== 'pending' && (
                        <Button size="small" variant="outlined" onClick={() => handleViewRequest(req)}>
                          {t('clubManager.memberRequests.actions.view')}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
          <TablePagination
            component="div"
            count={total}
            page={page}
            rowsPerPage={pageSize}
            onPageChange={(_, next) => setPage(next)}
            onRowsPerPageChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(0);
            }}
            rowsPerPageOptions={[10, 25, 50]}
          />
        </Card>
      )}

      {/* Slide-over panel */}
      <Drawer
        anchor="right"
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        PaperProps={{
          sx: { width: { xs: '100%', sm: 480 }, p: 3 }
        }}
      >
        {selectedRequest && (
          <Stack spacing={3} sx={{ height: '100%' }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Typography variant="h6" fontWeight={700}>
                {t('clubManager.memberRequests.panel.title')}
              </Typography>
              <IconButton size="small" onClick={() => setPanelOpen(false)}>
                <Close />
              </IconButton>
            </Stack>

            <Stack direction="row" alignItems="center" spacing={2}>
              <Avatar src={selectedRequest.user.avatarUrl ?? undefined} sx={{ width: 56, height: 56 }}>
                {selectedRequest.user.fullName.charAt(0)}
              </Avatar>
              <Box>
                <Typography variant="subtitle1" fontWeight={700}>
                  {selectedRequest.user.fullName}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {selectedRequest.user.email}
                </Typography>
                {selectedRequest.user.university && (
                  <Typography variant="caption" color="text.secondary">
                    {selectedRequest.user.university}
                  </Typography>
                )}
              </Box>
            </Stack>

            <Stack direction="row" spacing={1}>
              <Chip
                label={t(`clubManager.memberRequests.status.${selectedRequest.status}`)}
                color={statusColor(selectedRequest.status) as 'success' | 'error' | 'warning'}
              />
              <Chip
                label={t('clubManager.memberRequests.panel.submittedChip', { date: formatDate(selectedRequest.submittedAt) })}
                variant="outlined"
                size="small"
              />
            </Stack>

            <Divider />

            {selectedRequest.answers.length > 0 && (
              <Stack spacing={2}>
                <Typography variant="subtitle2" fontWeight={700} color="text.secondary">
                  {t('clubManager.memberRequests.panel.formAnswers')}
                </Typography>
                {selectedRequest.answers.map((ans, idx) => (
                  <Box key={idx}>
                    <Typography variant="body2" fontWeight={600} gutterBottom>
                      {ans.question}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {ans.answer || t('clubManager.memberRequests.panel.noAnswer')}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            )}

            {selectedRequest.reviewNote && (
              <>
                <Divider />
                <Box>
                  <Typography variant="subtitle2" fontWeight={700} color="text.secondary" gutterBottom>
                    {t('clubManager.memberRequests.panel.reviewNote')}
                  </Typography>
                  <Typography variant="body2">{selectedRequest.reviewNote}</Typography>
                </Box>
              </>
            )}

            {selectedRequest.status === 'pending' && (
              <>
                <Box sx={{ flex: 1 }} />
                <Divider />
                <Stack direction="row" spacing={1.5}>
                  <Button
                    fullWidth
                    variant="contained"
                    color="success"
                    startIcon={<CheckCircleOutline />}
                    onClick={() => handleApprove(selectedRequest)}
                    disabled={approveMutation.isPending}
                  >
                    {t('clubManager.memberRequests.actions.approve')}
                  </Button>
                  <Button
                    fullWidth
                    variant="outlined"
                    color="error"
                    startIcon={<CancelOutlined />}
                    onClick={() => handleOpenReject(selectedRequest)}
                    disabled={rejectMutation.isPending}
                  >
                    {t('clubManager.memberRequests.actions.reject')}
                  </Button>
                </Stack>
              </>
            )}
          </Stack>
        )}
      </Drawer>

      {/* Reject reason dialog */}
      <Dialog open={Boolean(rejectDialog)} onClose={() => setRejectDialog(null)} fullWidth maxWidth="sm">
        <DialogTitle>{t('clubManager.memberRequests.rejectDialog.title')}</DialogTitle>
        <DialogContent>
          <Stack spacing={1.5} sx={{ pt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              {rejectDialog?.request.user.fullName}
            </Typography>
            <TextField
              label={t('clubManager.memberRequests.rejectDialog.reasonLabel')}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              multiline
              minRows={3}
              fullWidth
              helperText={t('clubManager.memberRequests.rejectDialog.reasonHelper')}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejectDialog(null)}>{t('clubManager.memberRequests.rejectDialog.cancel')}</Button>
          <Button variant="contained" color="error" onClick={handleConfirmReject} disabled={rejectMutation.isPending}>
            {rejectMutation.isPending
              ? t('clubManager.memberRequests.rejectDialog.confirming')
              : t('clubManager.memberRequests.rejectDialog.confirm')}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
