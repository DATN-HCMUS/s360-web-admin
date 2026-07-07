import { useState, useEffect } from 'react';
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
  InputAdornment,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Typography
} from '@mui/material';
import { Business, Check, Close, Groups, Search } from '@mui/icons-material';
import { useLocation } from 'react-router-dom';
import { alpha } from '@mui/material/styles';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { notifyError, notifySuccess } from 'utils/notification';
import { adminSystemApi } from '../api/adminSystemApi';
import type { ClubCreationRequest, SystemOrganization } from '../model/types';

const fmt = (v: string) => new Date(v).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });

const STATUS_CFG = {
  pending: { label: 'Chờ duyệt', color: 'warning' as const },
  approved: { label: 'Đã duyệt', color: 'success' as const },
  rejected: { label: 'Từ chối', color: 'error' as const }
};

// ── Reject dialog ──────────────────────────────────────────────────────────
function RejectDialog({
  open,
  onClose,
  onConfirm,
  loading
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  loading: boolean;
}) {
  const [reason, setReason] = useState('');
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
      <DialogTitle>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Close color="error" />
          <Typography fontWeight={700}>Từ chối yêu cầu</Typography>
        </Stack>
      </DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Nhập lý do từ chối. Người dùng sẽ nhận được thông báo này.
        </Typography>
        <TextField
          label="Lý do từ chối"
          multiline
          rows={3}
          fullWidth
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Vd: Mô tả CLB không đủ rõ ràng, vui lòng bổ sung thêm thông tin..."
          autoFocus
        />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} variant="outlined" sx={{ borderRadius: 2, textTransform: 'none' }}>
          Huỷ
        </Button>
        <Button
          variant="contained"
          color="error"
          disabled={!reason.trim() || loading}
          onClick={() => onConfirm(reason)}
          sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 700 }}
        >
          {loading ? 'Đang xử lý...' : 'Xác nhận từ chối'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ── Request detail card ────────────────────────────────────────────────────
function RequestCard({
  req,
  onApprove,
  onReject,
  approving,
  rejecting
}: {
  req: ClubCreationRequest;
  onApprove: () => void;
  onReject: () => void;
  approving: boolean;
  rejecting: boolean;
}) {
  const statusCfg = STATUS_CFG[req.status];
  const isPending = req.status === 'pending';

  return (
    <Card
      variant="outlined"
      sx={{
        borderRadius: 3,
        overflow: 'hidden',
        borderColor: req.status === 'pending' ? 'warning.main' : 'divider',
        borderWidth: req.status === 'pending' ? 1.5 : 1
      }}
    >
      {/* Card header */}
      <Box
        sx={(theme) => ({
          px: 2.5,
          py: 1.5,
          bgcolor: req.status === 'pending' ? alpha(theme.palette.warning.main, 0.06) : alpha(theme.palette.grey[500], 0.04),
          borderBottom: '1px solid',
          borderColor: 'divider',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        })}
      >
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Typography variant="caption" color="text.secondary" fontWeight={600}>
            #{req.id.slice(-6).toUpperCase()}
          </Typography>
          <Chip label={statusCfg.label} color={statusCfg.color} size="small" sx={{ fontWeight: 700, fontSize: '0.7rem' }} />
          {req.organization.isNew && (
            <Chip
              label="Tổ chức mới"
              size="small"
              color="info"
              variant="outlined"
              icon={<Business sx={{ fontSize: '0.75rem !important' }} />}
              sx={{ fontSize: '0.7rem' }}
            />
          )}
        </Stack>
        <Typography variant="caption" color="text.secondary">
          {fmt(req.submittedAt)}
        </Typography>
      </Box>

      <Box sx={{ p: 2.5 }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2.5 }}>
          {/* Left: Proposed club */}
          <Stack spacing={2}>
            <Box>
              <Typography
                variant="caption"
                color="text.secondary"
                fontWeight={700}
                sx={{ textTransform: 'uppercase', letterSpacing: '0.5px' }}
              >
                Câu lạc bộ đề xuất
              </Typography>
              <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mt: 1 }}>
                <Box
                  sx={(theme) => ({
                    width: 44,
                    height: 44,
                    borderRadius: 2,
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    color: 'primary.main',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: '1.1rem'
                  })}
                >
                  {req.club.name.charAt(0)}
                </Box>
                <Box>
                  <Typography variant="subtitle2" fontWeight={800}>
                    {req.club.name}
                  </Typography>
                  <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap sx={{ mt: 0.5 }}>
                    {req.club.tags.map((t) => (
                      <Chip
                        key={t}
                        label={t}
                        size="small"
                        variant="outlined"
                        sx={{ fontSize: '0.65rem', height: 18, borderColor: 'divider', color: 'text.secondary' }}
                      />
                    ))}
                  </Stack>
                </Box>
              </Stack>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5, lineHeight: 1.6 }}>
                {req.club.description}
              </Typography>
              {req.club.contactEmail && (
                <Typography variant="caption" color="primary.main" sx={{ mt: 0.5, display: 'block' }}>
                  {req.club.contactEmail}
                </Typography>
              )}
            </Box>

            {/* Organization */}
            <Box
              sx={(theme) => ({
                p: 1.75,
                borderRadius: 2,
                bgcolor: req.organization.isNew ? alpha(theme.palette.info.main, 0.06) : alpha(theme.palette.grey[500], 0.04),
                border: '1px solid',
                borderColor: req.organization.isNew ? alpha(theme.palette.info.main, 0.25) : 'divider'
              })}
            >
              <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.5 }}>
                <Business sx={{ fontSize: '0.9rem', color: req.organization.isNew ? 'info.main' : 'text.disabled' }} />
                <Typography variant="caption" fontWeight={700} color={req.organization.isNew ? 'info.main' : 'text.secondary'}>
                  {req.organization.isNew ? 'Tổ chức mới (cần duyệt)' : 'Tổ chức đã có'}
                </Typography>
              </Stack>
              <Typography variant="body2" fontWeight={600}>
                {req.organization.name}
              </Typography>
              {req.organization.isNew && req.organization.description && (
                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                  {req.organization.description}
                </Typography>
              )}
              {req.organization.isNew && req.organization.website && (
                <Typography variant="caption" color="primary" sx={{ display: 'block', mt: 0.25 }}>
                  {req.organization.website}
                </Typography>
              )}
            </Box>
          </Stack>

          {/* Right: Requester + review info */}
          <Stack spacing={2}>
            <Box>
              <Typography
                variant="caption"
                color="text.secondary"
                fontWeight={700}
                sx={{ textTransform: 'uppercase', letterSpacing: '0.5px' }}
              >
                Người yêu cầu → sẽ trở thành Manager
              </Typography>
              <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mt: 1 }}>
                <Avatar src={req.requester.avatarUrl} sx={{ width: 40, height: 40, fontSize: '1rem', borderRadius: 1.5 }}>
                  {req.requester.fullName.charAt(0)}
                </Avatar>
                <Box>
                  <Typography variant="body2" fontWeight={700}>
                    {req.requester.fullName}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {req.requester.email}
                  </Typography>
                </Box>
              </Stack>
            </Box>

            {/* Review info (approved/rejected) */}
            {req.status !== 'pending' && (
              <Box
                sx={(theme) => ({
                  p: 1.75,
                  borderRadius: 2,
                  bgcolor: alpha(req.status === 'approved' ? theme.palette.success.main : theme.palette.error.main, 0.06),
                  border: '1px solid',
                  borderColor: alpha(req.status === 'approved' ? theme.palette.success.main : theme.palette.error.main, 0.2)
                })}
              >
                <Typography variant="caption" fontWeight={700} color={req.status === 'approved' ? 'success.main' : 'error.main'}>
                  {req.status === 'approved' ? '✓ Đã duyệt' : '✗ Đã từ chối'} bởi {req.reviewedByName ?? 'Quản trị viên'} —{' '}
                  {req.reviewedAt ? fmt(req.reviewedAt) : ''}
                </Typography>
                {req.rejectionReason && (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    Lý do: {req.rejectionReason}
                  </Typography>
                )}
              </Box>
            )}

            {/* Actions */}
            {isPending && (
              <Stack direction="row" spacing={1.5} sx={{ mt: 'auto', pt: 1 }}>
                <Button
                  fullWidth
                  variant="outlined"
                  color="error"
                  startIcon={<Close />}
                  onClick={onReject}
                  disabled={rejecting || approving}
                  sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
                >
                  Từ chối
                </Button>
                <Button
                  fullWidth
                  variant="contained"
                  color="success"
                  startIcon={approving ? <CircularProgress size={14} color="inherit" /> : <Check />}
                  onClick={onApprove}
                  disabled={approving || rejecting}
                  sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 700 }}
                >
                  {approving ? 'Đang duyệt...' : 'Duyệt'}
                </Button>
              </Stack>
            )}
          </Stack>
        </Box>
      </Box>
    </Card>
  );
}

const ORG_STATUS_CFG = {
  pending: { label: 'Chờ duyệt', color: 'warning' as const },
  active: { label: 'Hoạt động', color: 'success' as const },
  approved: { label: 'Đã duyệt', color: 'success' as const },
  rejected: { label: 'Từ chối', color: 'error' as const }
};

// ── Organizations tab ──────────────────────────────────────────────────────
function OrganizationsTab() {
  const queryClient = useQueryClient();
  const [orgStatusFilter, setOrgStatusFilter] = useState<'all' | 'pending' | 'active' | 'approved' | 'rejected'>('all');
  const [orgSearch, setOrgSearch] = useState('');

  const { data: orgs = [], isLoading } = useQuery({
    queryKey: ['system', 'organizations'],
    queryFn: () => adminSystemApi.listOrganizations(),
    staleTime: 0,
    refetchOnMount: 'always'
  });

  const approveMutation = useMutation({
    mutationFn: adminSystemApi.approveOrganization,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system', 'organizations'] });
      notifySuccess('Đã duyệt tổ chức.');
    },
    onError: () => notifyError('Thao tác thất bại.')
  });
  const rejectMutation = useMutation({
    mutationFn: adminSystemApi.rejectOrganization,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system', 'organizations'] });
      notifySuccess('Đã từ chối tổ chức.');
    },
    onError: () => notifyError('Thao tác thất bại.')
  });

  if (isLoading)
    return (
      <Stack alignItems="center" sx={{ py: 6 }}>
        <CircularProgress />
      </Stack>
    );

  const countByStatus = (s: string) => orgs.filter((o: SystemOrganization) => o.status === s).length;

  const filtered = orgs.filter((o: SystemOrganization) => {
    const matchStatus = orgStatusFilter === 'all' || o.status === orgStatusFilter;
    const matchSearch = !orgSearch || o.name.toLowerCase().includes(orgSearch.toLowerCase());
    return matchStatus && matchSearch;
  });

  const filterOptions = [
    { key: 'all' as const, label: 'Tất cả', count: orgs.length, color: 'default' as const },
    { key: 'pending' as const, label: 'Chờ duyệt', count: countByStatus('pending'), color: 'warning' as const },
    { key: 'active' as const, label: 'Hoạt động', count: countByStatus('active'), color: 'success' as const },
    { key: 'rejected' as const, label: 'Từ chối', count: countByStatus('rejected'), color: 'error' as const }
  ];

  return (
    <Stack spacing={2.5}>
      {/* Filter bar */}
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
        <TextField
          placeholder="Tìm tên tổ chức..."
          value={orgSearch}
          onChange={(e) => setOrgSearch(e.target.value)}
          size="small"
          sx={{ maxWidth: 320 }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Search fontSize="small" />
                </InputAdornment>
              )
            }
          }}
        />
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {filterOptions.map(({ key, label, count, color }) => (
            <Chip
              key={key}
              label={`${label}${count > 0 ? ` (${count})` : ''}`}
              color={orgStatusFilter === key ? color : 'default'}
              variant={orgStatusFilter === key ? 'filled' : 'outlined'}
              onClick={() => setOrgStatusFilter(key)}
              sx={{ fontWeight: 600, cursor: 'pointer' }}
            />
          ))}
        </Stack>
      </Stack>

      {/* Table */}
      {filtered.length === 0 ? (
        <Alert severity="info" sx={{ borderRadius: 2 }}>
          Không có tổ chức nào
          {orgStatusFilter !== 'all' ? ` ở trạng thái "${filterOptions.find((f) => f.key === orgStatusFilter)?.label}"` : ''}.
        </Alert>
      ) : (
        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: 'grey.50' }}>
                  <TableCell sx={{ fontWeight: 700, minWidth: 220 }}>Tổ chức</TableCell>
                  <TableCell sx={{ fontWeight: 700, minWidth: 130 }}>Website</TableCell>
                  <TableCell sx={{ fontWeight: 700, minWidth: 110 }}>Ngày yêu cầu</TableCell>
                  <TableCell sx={{ fontWeight: 700, minWidth: 90 }} align="center">
                    Số CLB
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, minWidth: 110 }} align="center">
                    Trạng thái
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, minWidth: 160 }} align="right">
                    Hành động
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((org: SystemOrganization) => {
                  const cfg = ORG_STATUS_CFG[org.status as keyof typeof ORG_STATUS_CFG] ?? { label: org.status, color: 'default' as const };
                  const isPending = org.status === 'pending';
                  return (
                    <TableRow key={org.id} hover sx={{ '&:last-child td': { border: 0 } }}>
                      <TableCell sx={{ maxWidth: 280 }}>
                        <Stack direction="row" alignItems="center" spacing={1.5}>
                          <Box
                            sx={(theme) => ({
                              width: 34,
                              height: 34,
                              borderRadius: 1.5,
                              bgcolor: alpha(isPending ? theme.palette.warning.main : theme.palette.primary.main, 0.1),
                              color: isPending ? 'warning.main' : 'primary.main',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 700,
                              fontSize: '0.85rem',
                              flexShrink: 0
                            })}
                          >
                            {org.name.charAt(0)}
                          </Box>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography variant="body2" fontWeight={700} noWrap>
                              {org.name}
                            </Typography>
                            {org.description && (
                              <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block', maxWidth: 220 }}>
                                {org.description}
                              </Typography>
                            )}
                          </Box>
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color={org.website ? 'primary' : 'text.secondary'} noWrap>
                          {org.website ?? '—'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary" noWrap>
                          {fmt(org.createdAt)}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2" fontWeight={700}>
                          {org.clubCount}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={cfg.label}
                          color={cfg.color}
                          size="small"
                          variant="outlined"
                          sx={{ fontWeight: 600, fontSize: '0.7rem' }}
                        />
                      </TableCell>
                      <TableCell align="right">
                        {isPending ? (
                          <Stack direction="row" justifyContent="flex-end" spacing={1}>
                            <Button
                              size="small"
                              variant="outlined"
                              color="error"
                              onClick={() => rejectMutation.mutate(org.id)}
                              disabled={rejectMutation.isPending}
                              sx={{ textTransform: 'none', borderRadius: 1.5 }}
                            >
                              Từ chối
                            </Button>
                            <Button
                              size="small"
                              variant="contained"
                              color="success"
                              onClick={() => approveMutation.mutate(org.id)}
                              disabled={approveMutation.isPending}
                              sx={{ textTransform: 'none', borderRadius: 1.5, fontWeight: 700 }}
                            >
                              Duyệt
                            </Button>
                          </Stack>
                        ) : (
                          <Typography variant="caption" color="text.disabled">
                            —
                          </Typography>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Box>
        </Card>
      )}
    </Stack>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────
export default function ClubApprovalsPage() {
  const queryClient = useQueryClient();
  const location = useLocation();
  const [tab, setTab] = useState(location.pathname.includes('organizations') ? 1 : 0);

  useEffect(() => {
    setTab(location.pathname.includes('organizations') ? 1 : 0);
  }, [location.pathname]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [rejectTarget, setRejectTarget] = useState<string | null>(null);

  const {
    data: result,
    isLoading,
    isError
  } = useQuery({
    queryKey: ['system', 'club-requests', { search }],
    queryFn: () => adminSystemApi.listClubRequests({ search: search || undefined }),
    staleTime: 0,
    refetchOnMount: 'always'
  });

  const approveMutation = useMutation({
    mutationFn: adminSystemApi.approveClubRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system', 'club-requests'] });
      notifySuccess('Đã duyệt yêu cầu. User đã được phân quyền manager_clubs.');
    },
    onError: () => notifyError('Duyệt thất bại.')
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => adminSystemApi.rejectClubRequest(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system', 'club-requests'] });
      notifySuccess('Đã từ chối yêu cầu.');
      setRejectTarget(null);
    },
    onError: () => notifyError('Từ chối thất bại.')
  });

  const allRequests = result?.data ?? [];
  const totalPending = allRequests.filter((r) => r.status === 'pending').length;
  const totalApproved = allRequests.filter((r) => r.status === 'approved').length;
  const totalRejected = allRequests.filter((r) => r.status === 'rejected').length;

  const filtered = statusFilter === 'all' ? allRequests : allRequests.filter((r) => r.status === statusFilter);
  const pending = filtered.filter((r) => r.status === 'pending');
  const reviewed = filtered.filter((r) => r.status !== 'pending');

  const newOrgCount = allRequests.filter((r) => r.status === 'pending' && r.organization.isNew).length;
  const pendingCount = totalPending;

  return (
    <Stack spacing={3} sx={{ pt: 2 }}>
      {/* ── Header ── */}
      <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" spacing={2}>
        <Box>
          <Typography variant="h3" fontWeight={800}>
            Duyệt yêu cầu tạo CLB
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.25 }}>
            Xét duyệt đơn tạo CLB mới và phê duyệt tổ chức mới từ người dùng.
          </Typography>
        </Box>
        <Stack direction="row" spacing={1.5}>
          {pendingCount > 0 && (
            <Chip
              label={`${pendingCount} đơn chờ duyệt`}
              color="warning"
              icon={<Groups sx={{ fontSize: '0.9rem !important' }} />}
              sx={{ fontWeight: 700 }}
            />
          )}
          {newOrgCount > 0 && (
            <Chip
              label={`${newOrgCount} tổ chức mới`}
              color="info"
              icon={<Business sx={{ fontSize: '0.9rem !important' }} />}
              sx={{ fontWeight: 700 }}
            />
          )}
        </Stack>
      </Stack>

      {/* ── Tabs ── */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} TabIndicatorProps={{ style: { height: 3, borderRadius: '3px 3px 0 0' } }}>
          <Tab
            label={
              <Stack direction="row" alignItems="center" spacing={0.75}>
                <Groups fontSize="small" />
                <span>Đơn tạo CLB</span>
                {pendingCount > 0 && (
                  <Chip label={pendingCount} size="small" color="warning" sx={{ height: 18, fontSize: '0.65rem', minWidth: 22 }} />
                )}
              </Stack>
            }
            sx={{ textTransform: 'none', fontWeight: 600, minHeight: 48 }}
          />
          <Tab
            label={
              <Stack direction="row" alignItems="center" spacing={0.75}>
                <Business fontSize="small" />
                <span>Tổ chức</span>
              </Stack>
            }
            sx={{ textTransform: 'none', fontWeight: 600, minHeight: 48 }}
          />
        </Tabs>
      </Box>

      {/* ── Tab 0: Club requests ── */}
      {tab === 0 && (
        <Stack spacing={3}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
            <TextField
              placeholder="Tìm tên CLB, người yêu cầu, tổ chức..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              size="small"
              sx={{ maxWidth: 400 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search fontSize="small" />
                  </InputAdornment>
                )
              }}
            />
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {(
                [
                  { key: 'all', label: 'Tất cả', count: allRequests.length, color: 'default' },
                  { key: 'pending', label: 'Chờ duyệt', count: totalPending, color: 'warning' },
                  { key: 'approved', label: 'Đã duyệt', count: totalApproved, color: 'success' },
                  { key: 'rejected', label: 'Từ chối', count: totalRejected, color: 'error' }
                ] as const
              ).map(({ key, label, count, color }) => (
                <Chip
                  key={key}
                  label={`${label}${count > 0 ? ` (${count})` : ''}`}
                  color={statusFilter === key ? color : 'default'}
                  variant={statusFilter === key ? 'filled' : 'outlined'}
                  onClick={() => setStatusFilter(key)}
                  sx={{ fontWeight: 600, cursor: 'pointer' }}
                />
              ))}
            </Stack>
          </Stack>

          {isLoading && (
            <Stack alignItems="center" sx={{ py: 6 }}>
              <CircularProgress />
            </Stack>
          )}
          {isError && <Alert severity="error">Không thể tải danh sách yêu cầu.</Alert>}

          {!isLoading && !isError && (
            <Stack spacing={3}>
              {filtered.length === 0 && (
                <Alert severity="info" sx={{ borderRadius: 2 }}>
                  Không có đơn nào
                  {statusFilter !== 'all'
                    ? ` ở trạng thái "${STATUS_CFG[statusFilter as keyof typeof STATUS_CFG]?.label ?? statusFilter}"`
                    : ''}
                  .
                </Alert>
              )}

              {/* Pending group — only shown when filter is 'all' or 'pending' */}
              {pending.length > 0 && (
                <Box>
                  {statusFilter === 'all' && (
                    <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
                      <Typography variant="subtitle1" fontWeight={700} color="warning.main">
                        Đang chờ duyệt
                      </Typography>
                      <Chip label={pending.length} size="small" color="warning" sx={{ fontWeight: 700 }} />
                    </Stack>
                  )}
                  <Stack spacing={2}>
                    {pending.map((req) => (
                      <RequestCard
                        key={req.id}
                        req={req}
                        onApprove={() => approveMutation.mutate(req.id)}
                        onReject={() => setRejectTarget(req.id)}
                        approving={approveMutation.isPending && approveMutation.variables === req.id}
                        rejecting={rejectMutation.isPending && rejectMutation.variables?.id === req.id}
                      />
                    ))}
                  </Stack>
                </Box>
              )}

              {/* Reviewed group */}
              {reviewed.length > 0 && (
                <Box>
                  {statusFilter === 'all' && (
                    <Divider sx={{ my: 1 }}>
                      <Typography variant="caption" color="text.secondary">
                        Đã xử lý ({reviewed.length})
                      </Typography>
                    </Divider>
                  )}
                  <Stack spacing={2} sx={{ mt: statusFilter === 'all' ? 2 : 0 }}>
                    {reviewed.map((req) => (
                      <RequestCard
                        key={req.id}
                        req={req}
                        onApprove={() => approveMutation.mutate(req.id)}
                        onReject={() => setRejectTarget(req.id)}
                        approving={false}
                        rejecting={false}
                      />
                    ))}
                  </Stack>
                </Box>
              )}
            </Stack>
          )}
        </Stack>
      )}

      {/* ── Tab 1: Organizations ── */}
      {tab === 1 && <OrganizationsTab />}

      {/* ── Reject dialog ── */}
      <RejectDialog
        open={!!rejectTarget}
        onClose={() => setRejectTarget(null)}
        onConfirm={(reason) => {
          if (rejectTarget) rejectMutation.mutate({ id: rejectTarget, reason });
        }}
        loading={rejectMutation.isPending}
      />
    </Stack>
  );
}
