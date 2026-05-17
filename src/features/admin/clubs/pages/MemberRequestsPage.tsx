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
import { notifyError, notifySuccess } from 'utils/notification';
import { parseApiError } from 'shared/api/error';
import { useManagedClubs, useMemberRequests, useApproveRequest, useRejectRequest } from '../index';
import type { AdminMemberRequest, MemberRequestStatus } from '../model/types';

type TabStatus = 'all' | MemberRequestStatus;

const formatDate = (value: string) => new Date(value).toLocaleString('vi-VN');

const STATUS_TABS: Array<{ key: TabStatus; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' }
];

export default function MemberRequestsPage({ clubId: clubIdProp }: { clubId?: string } = {}) {
  const { clubId: clubIdParam } = useParams<{ clubId?: string }>();
  const [searchParams] = useSearchParams();
  const defaultRequestId = searchParams.get('requestId');

  const { data: clubs = [] } = useManagedClubs();
  const activeClubId = clubIdProp || clubIdParam || clubs[0]?.id || '';

  const [tab, setTab] = useState<TabStatus>('pending');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [selectedRequest, setSelectedRequest] = useState<AdminMemberRequest | null>(null);
  const [rejectDialog, setRejectDialog] = useState<{ request: AdminMemberRequest } | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [panelOpen, setPanelOpen] = useState(!!defaultRequestId);

  const filters = {
    status: tab,
    search: search.trim() || undefined,
    page,
    pageSize
  };

  const { data: result, isLoading, isError } = useMemberRequests(activeClubId, filters);
  const approveMutation = useApproveRequest(activeClubId);
  const rejectMutation = useRejectRequest(activeClubId);

  const rows = result?.data ?? [];
  const total = result?.total ?? 0;

  const handleViewRequest = (req: AdminMemberRequest) => {
    setSelectedRequest(req);
    setPanelOpen(true);
  };

  const handleApprove = async (req: AdminMemberRequest) => {
    try {
      await approveMutation.mutateAsync({ requestId: req.id });
      notifySuccess('Member request approved.');
      if (selectedRequest?.id === req.id) setPanelOpen(false);
    } catch (error) {
      notifyError(parseApiError(error, 'Failed to approve request.').message);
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
      notifySuccess('Member request rejected.');
      setRejectDialog(null);
      if (selectedRequest?.id === rejectDialog.request.id) setPanelOpen(false);
    } catch (error) {
      notifyError(parseApiError(error, 'Failed to reject request.').message);
    }
  };

  const counts = {
    all: total,
    pending: rows.filter((r) => r.status === 'pending').length,
    approved: rows.filter((r) => r.status === 'approved').length,
    rejected: rows.filter((r) => r.status === 'rejected').length
  };

  return (
    <Stack spacing={3} sx={{ pt: 2 }}>
      <Stack>
        <Typography variant="h3" fontWeight={700}>
          Member Requests
        </Typography>
        <Typography color="text.secondary">Review and manage club membership applications.</Typography>
      </Stack>

      {/* Filter tabs + search */}
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ md: 'center' }}>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {STATUS_TABS.map((t) => (
            <Chip
              key={t.key}
              label={`${t.label}${t.key !== 'all' ? ` (${counts[t.key]})` : ''}`}
              clickable
              color={tab === t.key ? 'primary' : 'default'}
              variant={tab === t.key ? 'filled' : 'outlined'}
              onClick={() => {
                setTab(t.key);
                setPage(0);
              }}
              sx={{ fontWeight: tab === t.key ? 700 : 500 }}
            />
          ))}
        </Stack>
        <TextField
          size="small"
          placeholder="Search by name or email..."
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

      {isError && <Alert severity="error">Failed to load member requests.</Alert>}

      {!isLoading && rows.length === 0 && <Alert severity="info">No member requests found.</Alert>}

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
                  <TableCell>Applicant</TableCell>
                  <TableCell>University</TableCell>
                  <TableCell>Submitted</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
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
                        {req.user.university ?? 'N/A'}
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
                        label={req.status}
                        color={req.status === 'approved' ? 'success' : req.status === 'rejected' ? 'error' : 'warning'}
                      />
                    </TableCell>
                    <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                      {req.status === 'pending' && (
                        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                          <Tooltip title="Approve">
                            <IconButton
                              size="small"
                              color="success"
                              onClick={() => handleApprove(req)}
                              disabled={approveMutation.isPending}
                            >
                              <CheckCircleOutline fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Reject">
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
                            Review
                          </Button>
                        </Stack>
                      )}
                      {req.status !== 'pending' && (
                        <Button size="small" variant="outlined" onClick={() => handleViewRequest(req)}>
                          View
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
                Application Detail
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
                label={selectedRequest.status}
                color={selectedRequest.status === 'approved' ? 'success' : selectedRequest.status === 'rejected' ? 'error' : 'warning'}
              />
              <Chip label={`Submitted ${formatDate(selectedRequest.submittedAt)}`} variant="outlined" size="small" />
            </Stack>

            <Divider />

            {selectedRequest.answers.length > 0 && (
              <Stack spacing={2}>
                <Typography variant="subtitle2" fontWeight={700} color="text.secondary">
                  FORM ANSWERS
                </Typography>
                {selectedRequest.answers.map((ans, idx) => (
                  <Box key={idx}>
                    <Typography variant="body2" fontWeight={600} gutterBottom>
                      {ans.question}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {ans.answer || 'No answer provided'}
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
                    REVIEW NOTE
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
                    Approve
                  </Button>
                  <Button
                    fullWidth
                    variant="outlined"
                    color="error"
                    startIcon={<CancelOutlined />}
                    onClick={() => handleOpenReject(selectedRequest)}
                    disabled={rejectMutation.isPending}
                  >
                    Reject
                  </Button>
                </Stack>
              </>
            )}
          </Stack>
        )}
      </Drawer>

      {/* Reject reason dialog */}
      <Dialog open={Boolean(rejectDialog)} onClose={() => setRejectDialog(null)} fullWidth maxWidth="sm">
        <DialogTitle>Reject Member Request</DialogTitle>
        <DialogContent>
          <Stack spacing={1.5} sx={{ pt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              {rejectDialog?.request.user.fullName}
            </Typography>
            <TextField
              label="Reason (optional)"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              multiline
              minRows={3}
              fullWidth
              helperText="This note may be shown to the applicant."
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejectDialog(null)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleConfirmReject} disabled={rejectMutation.isPending}>
            {rejectMutation.isPending ? 'Rejecting...' : 'Confirm Reject'}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
