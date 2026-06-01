import { useMemo, useState } from 'react';
import { Alert, Avatar, Box, Card, Chip, CircularProgress, InputAdornment, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { CheckCircleOutline, ErrorOutline, HourglassEmpty, Search } from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { adminSystemApi } from 'features/admin/system/api/adminSystemApi';
import type { ClubCreationRequest, ClubRequestStatus } from 'features/admin/system/model/types';
import type { ReactElement } from 'react';

type StatusFilter = ClubRequestStatus | 'all';

const STATUS_META: Record<
  ClubRequestStatus,
  {
    label: string;
    color: 'warning' | 'success' | 'error';
    icon: ReactElement;
    description: string;
  }
> = {
  pending: {
    label: 'Chờ duyệt',
    color: 'warning',
    icon: <HourglassEmpty fontSize="small" />,
    description: 'CLB đang chờ admin hệ thống xét duyệt và chưa hiển thị ngoài listing.'
  },
  approved: {
    label: 'Đã duyệt',
    color: 'success',
    icon: <CheckCircleOutline fontSize="small" />,
    description: 'CLB đã được duyệt. Bạn có thể quản lý CLB trong màn CLB của tôi.'
  },
  rejected: {
    label: 'Bị từ chối',
    color: 'error',
    icon: <ErrorOutline fontSize="small" />,
    description: 'Yêu cầu tạo CLB chưa được duyệt. Xem lý do để chỉnh sửa và gửi lại nếu cần.'
  }
};

const formatDate = (value?: string) => (value ? new Date(value).toLocaleString('vi-VN') : '—');

function RequestCard({ request }: { request: ClubCreationRequest }) {
  const meta = STATUS_META[request.status];

  return (
    <Card variant="outlined" sx={{ borderRadius: 3, p: 2.5 }}>
      <Stack spacing={2}>
        <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'flex-start' }} justifyContent="space-between" spacing={2}>
          <Stack direction="row" spacing={1.5} sx={{ minWidth: 0 }}>
            <Avatar src={request.club.logoUrl} sx={{ width: 48, height: 48, borderRadius: 2, fontWeight: 700 }}>
              {request.club.name.charAt(0)}
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle1" fontWeight={800} noWrap>
                {request.club.name}
              </Typography>
              <Typography variant="body2" color="text.secondary" noWrap>
                {request.organization.name}
              </Typography>
              <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
                {request.club.tags.map((tag) => (
                  <Chip key={tag} label={tag} size="small" variant="outlined" sx={{ height: 22, fontSize: '0.7rem' }} />
                ))}
                {request.organization.isNew && (
                  <Chip label="Tổ chức mới" size="small" color="info" variant="outlined" sx={{ height: 22, fontSize: '0.7rem' }} />
                )}
              </Stack>
            </Box>
          </Stack>

          <Chip
            icon={meta.icon}
            label={meta.label}
            color={meta.color}
            sx={{ fontWeight: 700, alignSelf: { xs: 'flex-start', sm: 'center' } }}
          />
        </Stack>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 1.5 }}>
          <Box>
            <Typography variant="caption" color="text.secondary" fontWeight={700}>
              NGÀY GỬI
            </Typography>
            <Typography variant="body2">{formatDate(request.submittedAt)}</Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary" fontWeight={700}>
              NGÀY DUYỆT
            </Typography>
            <Typography variant="body2">{formatDate(request.reviewedAt)}</Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary" fontWeight={700}>
              NGƯỜI DUYỆT
            </Typography>
            <Typography variant="body2">{request.reviewedBy || '—'}</Typography>
          </Box>
        </Box>

        <Alert
          severity={request.status === 'approved' ? 'success' : request.status === 'rejected' ? 'error' : 'warning'}
          sx={{ borderRadius: 2 }}
        >
          <Typography variant="body2">{request.rejectionReason || meta.description}</Typography>
        </Alert>
      </Stack>
    </Card>
  );
}

export default function MyClubRequestsPage() {
  const [status, setStatus] = useState<StatusFilter>('all');
  const [search, setSearch] = useState('');

  const { data, isLoading, isError } = useQuery({
    queryKey: ['club-manager', 'my-club-requests'],
    queryFn: () => adminSystemApi.listClubRequests({ pageSize: 100 })
  });

  const requests = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return (data?.data ?? []).filter((request) => {
      const matchesStatus = status === 'all' || request.status === status;
      const matchesSearch =
        !keyword ||
        request.club.name.toLowerCase().includes(keyword) ||
        request.organization.name.toLowerCase().includes(keyword) ||
        request.club.tags.some((tag) => tag.toLowerCase().includes(keyword));
      return matchesStatus && matchesSearch;
    });
  }, [data?.data, search, status]);

  const pendingCount = (data?.data ?? []).filter((request) => request.status === 'pending').length;

  return (
    <Stack spacing={3} sx={{ pt: 2 }}>
      <Stack direction={{ xs: 'column', md: 'row' }} alignItems={{ md: 'center' }} justifyContent="space-between" spacing={2}>
        <Box>
          <Typography variant="h3" fontWeight={800}>
            My Requests
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.25 }}>
            Theo dõi trạng thái các CLB bạn đã gửi tạo.
          </Typography>
        </Box>
        <Chip label={`${pendingCount} đơn chờ duyệt`} color={pendingCount > 0 ? 'warning' : 'default'} variant="outlined" />
      </Stack>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
        <TextField
          select
          size="small"
          label="Trạng thái"
          value={status}
          onChange={(event) => setStatus(event.target.value as StatusFilter)}
          sx={{ minWidth: 180 }}
        >
          <MenuItem value="all">Tất cả</MenuItem>
          <MenuItem value="pending">Chờ duyệt</MenuItem>
          <MenuItem value="approved">Đã duyệt</MenuItem>
          <MenuItem value="rejected">Bị từ chối</MenuItem>
        </TextField>
        <TextField
          size="small"
          placeholder="Tìm theo tên CLB, tổ chức, tag..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search fontSize="small" />
              </InputAdornment>
            )
          }}
          sx={{ minWidth: { md: 360 }, flex: 1 }}
        />
      </Stack>

      {isLoading && (
        <Stack alignItems="center" sx={{ py: 8 }}>
          <CircularProgress />
        </Stack>
      )}

      {isError && <Alert severity="error">Không thể tải danh sách yêu cầu tạo CLB.</Alert>}

      {!isLoading && !isError && requests.length === 0 && <Alert severity="info">Chưa có yêu cầu tạo CLB phù hợp.</Alert>}

      {!isLoading && !isError && requests.length > 0 && (
        <Stack spacing={2}>
          {requests.map((request) => (
            <RequestCard key={request.id} request={request} />
          ))}
        </Stack>
      )}
    </Stack>
  );
}
