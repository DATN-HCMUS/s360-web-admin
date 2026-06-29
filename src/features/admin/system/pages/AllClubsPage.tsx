import { useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Card,
  Chip,
  CircularProgress,
  Divider,
  IconButton,
  InputAdornment,
  MenuItem,
  Select,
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
import { CheckCircle, Groups, OpenInNew, PauseCircle, Search } from '@mui/icons-material';
import { alpha } from '@mui/material/styles';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { notifyError, notifySuccess } from 'utils/notification';
import { adminSystemApi } from '../api/adminSystemApi';
import type { SystemClub, SystemClubStatus } from '../model/types';

// ── Helpers ────────────────────────────────────────────────────────────────
const STATUS_CONFIG: Record<SystemClubStatus, { label: string; color: 'success' | 'error' | 'warning' }> = {
  active: { label: 'Hoạt động', color: 'success' },
  suspended: { label: 'Đã đình chỉ', color: 'error' },
  pending_approval: { label: 'Chờ duyệt', color: 'warning' }
};

const fmt = (v: string) => new Date(v).toLocaleDateString('vi-VN');

type FilterStatus = SystemClubStatus | 'all';

// ── Stat chip ──────────────────────────────────────────────────────────────
function StatBadge({ label, count, color }: { label: string; count: number; color: string }) {
  return (
    <Box
      sx={(theme) => ({
        px: 2,
        py: 1.25,
        borderRadius: 2.5,
        bgcolor: alpha(color, 0.08),
        border: '1px solid',
        borderColor: alpha(color, 0.2),
        display: 'flex',
        alignItems: 'center',
        gap: 1
      })}
    >
      <Typography variant="h5" fontWeight={800} sx={{ color }}>
        {count}
      </Typography>
      <Typography variant="caption" fontWeight={600} sx={{ color: 'text.secondary' }}>
        {label}
      </Typography>
    </Box>
  );
}

// ── Main ───────────────────────────────────────────────────────────────────
export default function AllClubsPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<FilterStatus>('all');
  const [page, setPage] = useState(0);
  const pageSize = 10;

  const {
    data: result,
    isLoading,
    isError
  } = useQuery({
    queryKey: ['system', 'clubs', { status, search, page }],
    queryFn: () =>
      adminSystemApi.listAllClubs({ status: status === 'all' ? undefined : status, search: search || undefined, page, pageSize })
  });

  const suspendMutation = useMutation({
    mutationFn: adminSystemApi.suspendClub,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system', 'clubs'] });
      notifySuccess('Đã đình chỉ CLB.');
    },
    onError: () => notifyError('Thao tác thất bại.')
  });
  const activateMutation = useMutation({
    mutationFn: adminSystemApi.activateClub,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system', 'clubs'] });
      notifySuccess('Đã kích hoạt CLB.');
    },
    onError: () => notifyError('Thao tác thất bại.')
  });

  const clubs = result?.data ?? [];
  const total = result?.total ?? 0;

  const activeCount = clubs.filter((c) => c.status === 'active').length;
  const pendingCount = clubs.filter((c) => c.status === 'pending_approval').length;
  const suspendedCount = clubs.filter((c) => c.status === 'suspended').length;

  return (
    <Stack spacing={3} sx={{ pt: 2 }}>
      {/* ── Header ── */}
      <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" spacing={2}>
        <Box>
          <Typography variant="h3" fontWeight={800}>
            Tất cả Câu lạc bộ
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.25 }}>
            Danh sách toàn bộ CLB trong hệ thống — xem, đình chỉ hoặc kích hoạt.
          </Typography>
        </Box>
      </Stack>

      {/* ── Stats ── */}
      <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
        <StatBadge label="Hoạt động" count={activeCount} color="#22c55e" />
        <StatBadge label="Chờ duyệt" count={pendingCount} color="#f59e0b" />
        <StatBadge label="Đình chỉ" count={suspendedCount} color="#ef4444" />
        <StatBadge label="Tổng cộng" count={total} color="#6366f1" />
      </Stack>

      {/* ── Filters ── */}
      <Card variant="outlined" sx={{ borderRadius: 3 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ p: 2 }}>
          <TextField
            placeholder="Tìm CLB, người quản lý, tổ chức..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            size="small"
            sx={{ flex: 1 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search fontSize="small" />
                </InputAdornment>
              )
            }}
          />
          <Select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as FilterStatus);
              setPage(0);
            }}
            size="small"
            sx={{ minWidth: 180 }}
          >
            <MenuItem value="all">Tất cả trạng thái</MenuItem>
            <MenuItem value="active">Hoạt động</MenuItem>
            <MenuItem value="pending_approval">Chờ duyệt</MenuItem>
            <MenuItem value="suspended">Đình chỉ</MenuItem>
          </Select>
        </Stack>

        {/* ── Table ── */}
        {isLoading && (
          <Stack alignItems="center" sx={{ py: 6 }}>
            <CircularProgress />
          </Stack>
        )}
        {isError && (
          <Alert severity="error" sx={{ m: 2 }}>
            Không thể tải danh sách CLB.
          </Alert>
        )}

        {!isLoading && !isError && (
          <>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'grey.50' }}>
                  <TableCell sx={{ fontWeight: 700 }}>Câu lạc bộ</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Tổ chức</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Quản lý CLB</TableCell>
                  <TableCell sx={{ fontWeight: 700 }} align="center">
                    Thành viên
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700 }} align="center">
                    Trạng thái
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Ngày tạo</TableCell>
                  <TableCell sx={{ fontWeight: 700 }} align="right">
                    Hành động
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {clubs.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                      <Stack alignItems="center" spacing={1}>
                        <Groups sx={{ fontSize: 40, color: 'text.disabled' }} />
                        <Typography color="text.secondary">Không tìm thấy CLB nào.</Typography>
                      </Stack>
                    </TableCell>
                  </TableRow>
                )}
                {clubs.map((club: SystemClub) => {
                  const statusCfg = STATUS_CONFIG[club.status];
                  return (
                    <TableRow key={club.id} hover sx={{ '&:last-child td': { border: 0 } }}>
                      {/* Club */}
                      <TableCell>
                        <Stack direction="row" alignItems="center" spacing={1.5}>
                          <Avatar
                            src={club.logoUrl || undefined}
                            sx={{
                              width: 38,
                              height: 38,
                              borderRadius: 1.5,
                              fontSize: '1rem',
                              fontWeight: 700,
                              bgcolor: 'grey.200',
                              color: 'grey.700'
                            }}
                          >
                            {club.name.charAt(0)}
                          </Avatar>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography variant="body2" fontWeight={700} noWrap>
                              {club.name}
                            </Typography>
                            <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                              {club.tags.slice(0, 2).map((t) => (
                                <Chip
                                  key={t}
                                  label={t}
                                  size="small"
                                  variant="outlined"
                                  sx={{
                                    fontSize: '0.65rem',
                                    height: 18,
                                    borderColor: 'divider',
                                    color: 'text.secondary',
                                    bgcolor: 'transparent'
                                  }}
                                />
                              ))}
                            </Stack>
                          </Box>
                        </Stack>
                      </TableCell>

                      {/* Org */}
                      <TableCell>
                        <Typography variant="body2" color="text.secondary" noWrap sx={{ maxWidth: 180 }}>
                          {club.organizationName ?? '—'}
                        </Typography>
                      </TableCell>

                      {/* Manager */}
                      <TableCell>
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <Avatar src={club.adminAvatarUrl} sx={{ width: 28, height: 28, fontSize: '0.75rem' }}>
                            {club.adminName.charAt(0)}
                          </Avatar>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography variant="body2" fontWeight={600} noWrap>
                              {club.adminName}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" noWrap display="block">
                              {club.adminEmail}
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>

                      {/* Members */}
                      <TableCell align="center">
                        <Typography variant="body2" fontWeight={700}>
                          {club.memberCount}
                        </Typography>
                        {club.pendingRequests > 0 && (
                          <Chip
                            label={`${club.pendingRequests} đơn`}
                            size="small"
                            color="warning"
                            sx={{ fontSize: '0.65rem', height: 18 }}
                          />
                        )}
                      </TableCell>

                      {/* Status */}
                      <TableCell align="center">
                        <Chip
                          label={statusCfg.label}
                          color={statusCfg.color}
                          size="small"
                          variant="outlined"
                          sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                        />
                      </TableCell>

                      {/* Created */}
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {fmt(club.createdAt)}
                        </Typography>
                      </TableCell>

                      {/* Actions */}
                      <TableCell align="right">
                        <Stack direction="row" justifyContent="flex-end" spacing={0.5}>
                          <Tooltip title="Xem chi tiết">
                            <IconButton size="small" onClick={() => navigate(`/admin/system/clubs/${club.id}`)}>
                              <OpenInNew fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          {club.status === 'active' && (
                            <Tooltip title="Đình chỉ CLB">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => suspendMutation.mutate(club.id)}
                                disabled={suspendMutation.isPending}
                              >
                                <PauseCircle fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          {(club.status === 'suspended' || club.status === 'pending_approval') && (
                            <Tooltip title="Kích hoạt CLB">
                              <IconButton
                                size="small"
                                color="success"
                                onClick={() => activateMutation.mutate(club.id)}
                                disabled={activateMutation.isPending}
                              >
                                <CheckCircle fontSize="small" />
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

            <Divider />
            <TablePagination
              component="div"
              count={total}
              page={page}
              rowsPerPage={pageSize}
              rowsPerPageOptions={[pageSize]}
              onPageChange={(_, p) => setPage(p)}
              labelDisplayedRows={({ from, to, count }) => `${from}–${to} trong ${count}`}
            />
          </>
        )}
      </Card>
    </Stack>
  );
}
