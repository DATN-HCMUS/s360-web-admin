import { Alert, Avatar, Box, Button, Card, Chip, CircularProgress, Divider, Stack, Typography } from '@mui/material';
import { ArrowBack, CheckCircle, Email, Groups, PauseCircle } from '@mui/icons-material';
import { alpha } from '@mui/material/styles';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { notifyError, notifySuccess } from 'utils/notification';
import type { SystemClub } from '../model/types';
import { adminSystemApi } from '../api/adminSystemApi';

type ClubDetail = SystemClub & { contactEmail?: string; coverUrl?: string };

const STATUS_CONFIG = {
  active: { label: 'Hoạt động', color: 'success' as const },
  suspended: { label: 'Đã đình chỉ', color: 'error' as const },
  pending_approval: { label: 'Chờ duyệt', color: 'warning' as const }
};

export default function AdminClubDetailPage() {
  const { clubId = '' } = useParams<{ clubId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    data: club,
    isLoading,
    isError
  } = useQuery<ClubDetail>({
    queryKey: ['admin', 'club', clubId],
    queryFn: () => adminSystemApi.getClub(clubId),
    enabled: !!clubId
  });

  const suspendMutation = useMutation({
    mutationFn: () => adminSystemApi.suspendClub(clubId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'club', clubId] });
      queryClient.invalidateQueries({ queryKey: ['system', 'clubs'] });
      notifySuccess('Đã đình chỉ CLB.');
    },
    onError: () => notifyError('Thao tác thất bại.')
  });

  const activateMutation = useMutation({
    mutationFn: () => adminSystemApi.activateClub(clubId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'club', clubId] });
      queryClient.invalidateQueries({ queryKey: ['system', 'clubs'] });
      notifySuccess('Đã kích hoạt CLB.');
    },
    onError: () => notifyError('Thao tác thất bại.')
  });

  if (isLoading)
    return (
      <Stack alignItems="center" justifyContent="center" sx={{ py: 10 }}>
        <CircularProgress />
      </Stack>
    );

  if (isError || !club) return <Alert severity="error">Không thể tải thông tin CLB.</Alert>;

  const statusCfg = STATUS_CONFIG[club.status] ?? STATUS_CONFIG.pending_approval;

  return (
    <Stack spacing={3} sx={{ pt: 1 }}>
      {/* Back button */}
      <Box>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate('/admin/system/clubs')}
          sx={{ textTransform: 'none', color: 'text.secondary', fontWeight: 600 }}
        >
          Quay lại danh sách CLB
        </Button>
      </Box>

      {/* Cover / header card */}
      <Card variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden' }}>
        {/* Cover */}
        <Box
          sx={(theme) => ({
            height: 160,
            bgcolor: alpha(theme.palette.primary.main, 0.12),
            backgroundImage: club.coverUrl ? `url(${club.coverUrl})` : undefined,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            position: 'relative'
          })}
        />

        <Box sx={{ px: 3, pb: 3 }}>
          {/* Logo lifted over cover */}
          <Avatar
            src={club.logoUrl}
            sx={{
              width: 80,
              height: 80,
              border: '3px solid',
              borderColor: 'background.paper',
              mt: -5,
              mb: 1.5,
              fontSize: '2rem',
              bgcolor: 'primary.main'
            }}
          >
            {club.name.charAt(0)}
          </Avatar>

          <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'flex-start' }} justifyContent="space-between" spacing={2}>
            <Box>
              <Stack direction="row" alignItems="center" spacing={1.5} flexWrap="wrap">
                <Typography variant="h4" fontWeight={800}>
                  {club.name}
                </Typography>
                <Chip label={statusCfg.label} color={statusCfg.color} size="small" sx={{ fontWeight: 700 }} />
              </Stack>
              {club.organizationName && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  {club.organizationName}
                </Typography>
              )}
              <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
                {club.tags.map((t) => (
                  <Chip key={t} label={t} size="small" variant="outlined" sx={{ fontSize: '0.7rem', height: 20 }} />
                ))}
              </Stack>
            </Box>

            {/* Actions */}
            <Stack direction="row" spacing={1} flexShrink={0}>
              {club.status === 'active' && (
                <Button
                  variant="outlined"
                  color="error"
                  startIcon={<PauseCircle />}
                  onClick={() => suspendMutation.mutate()}
                  disabled={suspendMutation.isPending}
                  sx={{ textTransform: 'none', borderRadius: 2 }}
                >
                  Đình chỉ
                </Button>
              )}
              {(club.status === 'suspended' || club.status === 'pending_approval') && (
                <Button
                  variant="contained"
                  color="success"
                  startIcon={<CheckCircle />}
                  onClick={() => activateMutation.mutate()}
                  disabled={activateMutation.isPending}
                  sx={{ textTransform: 'none', borderRadius: 2, fontWeight: 700 }}
                >
                  Kích hoạt
                </Button>
              )}
            </Stack>
          </Stack>
        </Box>
      </Card>

      {/* Info grid */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
        {/* Left: description + contact */}
        <Stack spacing={2}>
          <Card variant="outlined" sx={{ borderRadius: 3, p: 2.5 }}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>
              Mô tả
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.8 }}>
              {club.description || 'Chưa có mô tả.'}
            </Typography>

            {club.contactEmail && (
              <>
                <Divider sx={{ my: 2 }} />
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Email fontSize="small" color="action" />
                  <Typography variant="body2">{club.contactEmail}</Typography>
                </Stack>
              </>
            )}
          </Card>
        </Stack>

        {/* Right: stats */}
        <Stack spacing={2}>
          <Card variant="outlined" sx={{ borderRadius: 3, p: 2.5 }}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2 }}>
              Thống kê
            </Typography>
            <Stack spacing={1.5}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Stack direction="row" spacing={1} alignItems="center">
                  <Groups fontSize="small" color="action" />
                  <Typography variant="body2" color="text.secondary">
                    Thành viên
                  </Typography>
                </Stack>
                <Typography variant="subtitle2" fontWeight={700}>
                  {club.memberCount.toLocaleString()}
                </Typography>
              </Stack>
              <Divider />
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="body2" color="text.secondary">
                  Ngày tạo
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  {new Date(club.createdAt).toLocaleDateString('vi-VN')}
                </Typography>
              </Stack>
              {club.organizationName && (
                <>
                  <Divider />
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="body2" color="text.secondary">
                      Tổ chức
                    </Typography>
                    <Typography variant="body2" fontWeight={600}>
                      {club.organizationName}
                    </Typography>
                  </Stack>
                </>
              )}
            </Stack>
          </Card>
        </Stack>
      </Box>
    </Stack>
  );
}
