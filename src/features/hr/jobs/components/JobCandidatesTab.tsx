import { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Typography,
  Avatar,
  Chip,
  TextField,
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Stack,
  Paper,
  CircularProgress,
  Alert,
  Tooltip,
  IconButton,
  Divider
} from '@mui/material';
import { useTheme, alpha } from '@mui/material/styles';
import {
  Search,
  Email,
  Phone,
  ExpandMore,
  PersonOff,
  CalendarMonth,
  ChevronRight,
  Edit as EditIcon,
  ArticleOutlined
} from '@mui/icons-material';
import { CvViewerDrawer } from './CvViewerDrawer';
import { useJobCandidatesQuery, useUpdateCandidateStatusMutation, useRetryAiScoringMutation } from '../hooks/useJobCandidates';
import type { CandidateItem, CandidateStatus, CandidateUpdatableStatus } from '../model/types';
import { CandidateProfileModal } from './CandidateProfileModal';
import { UpdateCandidateStatusDialog } from './UpdateCandidateStatusDialog';
import { AiScoreChip } from './AiScoreChip';

// ─── Status config ──────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<CandidateStatus, { label: string; color: string; bg: string }> = {
  applied: { label: 'Đã ứng tuyển', color: '#2196F3', bg: '#E3F2FD' },
  waiting: { label: 'Chờ xét duyệt', color: '#FF9800', bg: '#FFF3E0' },
  passedcv: { label: 'Qua CV', color: '#9C27B0', bg: '#F3E5F5' },
  interview: { label: 'Phỏng vấn', color: '#00BCD4', bg: '#E0F7FA' },
  offer: { label: 'Offer', color: '#4CAF50', bg: '#E8F5E9' },
  offer_accepted: { label: 'Đã nhận offer', color: '#2E7D32', bg: '#E8F5E9' },
  offer_declined: { label: 'Đã từ chối offer', color: '#F57C00', bg: '#FFF3E0' },
  withdrawn: { label: 'Đã rút hồ sơ', color: '#5C6BC0', bg: '#E8EAF6' },
  rejected: { label: 'Từ chối', color: '#F44336', bg: '#FFEBEE' },
  closed_by_system: { label: 'Đóng bởi hệ thống', color: '#546E7A', bg: '#ECEFF1' }
};

const STATUS_ORDER: CandidateUpdatableStatus[] = ['applied', 'waiting', 'passedcv', 'interview', 'offer', 'rejected'];

// ─── Safe date formatter ─────────────────────────────────────────────────────
// Handles both ISO format and PostgreSQL format: '2026-03-20 22:36:50.501172+07'
const formatDate = (value: string | Date | null | undefined): string => {
  if (!value) return '—';
  try {
    let normalized: string;
    if (value instanceof Date) {
      normalized = value.toISOString();
    } else {
      // PostgreSQL format: '2026-03-20 22:36:50.501172+07'
      // → normalize to ISO: '2026-03-20T22:36:50.501172+07:00'
      normalized = value
        .replace(' ', 'T') // space → T
        .replace(/([+-])(\d{2})$/, '$1$2:00'); // +07 → +07:00
    }
    const d = new Date(normalized);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch {
    return '—';
  }
};

// ─── Single candidate card ──────────────────────────────────────────────────

interface CandidateCardProps {
  item: CandidateItem;
  onViewProfile: () => void;
  onUpdateStatus: () => void;
  onRetryAi: () => void;
  onViewCv: () => void;
  isUpdating: boolean;
  isRetryingAi: boolean;
}

const CandidateCard = ({ item, onViewProfile, onUpdateStatus, onRetryAi, onViewCv, isUpdating, isRetryingAi }: CandidateCardProps) => {
  const theme = useTheme();
  const { candidate, status, appliedAt } = item;
  const cfg = STATUS_CONFIG[status as CandidateStatus] ?? STATUS_CONFIG.applied;

  const displayName = candidate.fullName?.trim() || candidate.email || 'Ứng viên';

  const initials = displayName
    .split(' ')
    .map((n: string) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <Paper
      elevation={0}
      onClick={onViewProfile}
      sx={{
        border: `1px solid ${alpha(theme.palette.divider, 0.7)}`,
        borderRadius: 3,
        p: 2,
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        '&:hover': {
          borderColor: theme.palette.primary.light,
          boxShadow: `0 4px 20px ${alpha(theme.palette.primary.main, 0.08)}`,
          transform: 'translateY(-1px)'
        }
      }}
    >
      {/* Mobile-first: keep card concise; full details in modal on tap */}
      <Stack direction="row" spacing={2} alignItems="flex-start">
        <Avatar
          src={candidate.avatarUrl ?? undefined}
          alt={displayName}
          sx={{
            width: 52,
            height: 52,
            bgcolor: alpha(theme.palette.primary.main, candidate.avatarUrl ? 0 : 0.15),
            color: theme.palette.primary.main,
            fontWeight: 700,
            fontSize: 18,
            flexShrink: 0
          }}
        >
          {!candidate.avatarUrl && initials}
        </Avatar>

        <Box flex={1} minWidth={0}>
          <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap" mb={0.75}>
            <Typography variant="subtitle1" fontWeight={600} noWrap>
              {displayName}
            </Typography>
            <Chip
              label={cfg.label}
              size="small"
              sx={{
                bgcolor: cfg.bg,
                color: cfg.color,
                fontWeight: 600,
                fontSize: '0.7rem',
                height: 22,
                border: `1px solid ${alpha(cfg.color, 0.3)}`
              }}
            />
          </Stack>

          <Stack direction="row" spacing={1} flexWrap="wrap" alignItems="center" mb={0.5}>
            <AiScoreChip
              score={item.aiMatchScore}
              aiStatus={item.aiStatus}
              assessable={item.aiFeedback?.assessable}
              onRetry={item.aiStatus === 'FAILED' ? onRetryAi : undefined}
              retrying={isRetryingAi}
            />
          </Stack>

          <Stack direction="row" spacing={2} flexWrap="wrap" alignItems="center">
            <Stack direction="row" alignItems="center" spacing={0.5}>
              <CalendarMonth sx={{ fontSize: 14, color: 'text.disabled' }} />
              <Typography variant="caption" color="text.secondary">
                Nộp ngày: {formatDate(appliedAt)}
              </Typography>
            </Stack>
            {candidate.email && (
              <Stack direction="row" alignItems="center" spacing={0.5}>
                <Email sx={{ fontSize: 14, color: 'text.disabled' }} />
                <Typography variant="caption" color="text.secondary">
                  {candidate.email}
                </Typography>
              </Stack>
            )}
            {candidate.phone && (
              <Stack direction="row" alignItems="center" spacing={0.5}>
                <Phone sx={{ fontSize: 14, color: 'text.disabled' }} />
                <Typography variant="caption" color="text.secondary">
                  {candidate.phone}
                </Typography>
              </Stack>
            )}
          </Stack>
        </Box>

        <Stack direction="row" spacing={0.25} alignItems="center" flexShrink={0}>
          <Tooltip title="Mở chi tiết hồ sơ">
            <ChevronRight sx={{ color: 'text.disabled' }} />
          </Tooltip>

          <Divider orientation="vertical" sx={{ height: 20, mx: 0.5 }} />

          {item.resumeUrl && (
            <Tooltip title="Xem CV">
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  onViewCv();
                }}
                sx={{ color: theme.palette.text.secondary }}
              >
                <ArticleOutlined fontSize="small" />
              </IconButton>
            </Tooltip>
          )}

          <Tooltip title="Cập nhật trạng thái">
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onUpdateStatus();
              }}
              disabled={isUpdating}
              sx={{
                color: theme.palette.text.secondary
              }}
            >
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>
    </Paper>
  );
};

// ─── Main Tab ───────────────────────────────────────────────────────────────

interface JobCandidatesTabProps {
  jobId: string;
}

type CandidateSortOrder = 'newest' | 'oldest';

const JobCandidatesTab = ({ jobId }: JobCandidatesTabProps) => {
  const theme = useTheme();
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<CandidateStatus | 'all'>('all');
  const [appliedFrom, setAppliedFrom] = useState('');
  const [appliedTo, setAppliedTo] = useState('');
  const [sortOrder, setSortOrder] = useState<CandidateSortOrder>('newest');

  // Modal states
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [selectedCandidateForProfile, setSelectedCandidateForProfile] = useState<CandidateItem | null>(null);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [selectedCandidateForStatus, setSelectedCandidateForStatus] = useState<CandidateItem | null>(null);
  const [cvDrawerOpen, setCvDrawerOpen] = useState(false);
  const [selectedCandidateForCv, setSelectedCandidateForCv] = useState<CandidateItem | null>(null);
  const updateMutation = useUpdateCandidateStatusMutation(jobId);
  const retryAiMutation = useRetryAiScoringMutation(jobId);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isError } = useJobCandidatesQuery(jobId, {
    search: search || undefined,
    status: statusFilter,
    page: 1,
    limit: 100
  });

  const candidates = useMemo(() => {
    const raw: CandidateItem[] = data?.data?.candidates ?? [];

    const fromTime = appliedFrom ? new Date(`${appliedFrom}T00:00:00`).getTime() : null;
    const toTime = appliedTo ? new Date(`${appliedTo}T23:59:59`).getTime() : null;

    const filtered =
      fromTime || toTime
        ? raw.filter((item) => {
            const appliedTime = new Date(item.appliedAt).getTime();
            if (Number.isNaN(appliedTime)) return false;
            if (fromTime !== null && appliedTime < fromTime) return false;
            if (toTime !== null && appliedTime > toTime) return false;
            return true;
          })
        : raw;

    // Always sort — dropdown must always take effect
    return [...filtered].sort((a, b) => {
      const aTime = new Date(a.appliedAt).getTime();
      const bTime = new Date(b.appliedAt).getTime();
      if (Number.isNaN(aTime) || Number.isNaN(bTime)) return 0;
      return sortOrder === 'oldest' ? aTime - bTime : bTime - aTime;
    });
  }, [data?.data?.candidates, appliedFrom, appliedTo, sortOrder]);

  const total = Number((data?.meta as { total?: number } | undefined)?.total ?? candidates.length);

  const handleViewProfile = (candidate: CandidateItem) => {
    setSelectedCandidateForProfile(candidate);
    setProfileModalOpen(true);
  };

  const handleUpdateStatus = (candidate: CandidateItem) => {
    setSelectedCandidateForStatus(candidate);
    setStatusDialogOpen(true);
  };

  const handleConfirmStatusUpdate = ({ status, offerExpiresAt }: { status: CandidateUpdatableStatus; offerExpiresAt?: string }) => {
    if (selectedCandidateForStatus) {
      updateMutation.mutate(
        {
          applicationId: selectedCandidateForStatus.applicationId,
          status,
          offerExpiresAt
        },
        {
          onSuccess: () => {
            setStatusDialogOpen(false);
            setSelectedCandidateForStatus(null);
          }
        }
      );
    }
  };

  return (
    <Box>
      {/* Header */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2.5}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Typography variant="h6" fontWeight={700}>
            Danh sách ứng viên
          </Typography>
          {!isLoading && (
            <Chip
              label={`${total} người`}
              size="small"
              sx={{
                bgcolor: alpha(theme.palette.primary.main, 0.1),
                color: theme.palette.primary.main,
                fontWeight: 700,
                height: 22,
                fontSize: '0.72rem'
              }}
            />
          )}
        </Stack>
      </Stack>

      {/* Filters */}
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} mb={2.5}>
        <TextField
          size="small"
          placeholder="Tìm tên, email ứng viên..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search sx={{ fontSize: 18, color: 'text.disabled' }} />
              </InputAdornment>
            )
          }}
          sx={{ flex: 1, maxWidth: 360 }}
        />

        <TextField
          size="small"
          type="date"
          label="Nộp từ ngày"
          value={appliedFrom}
          onChange={(e) => setAppliedFrom(e.target.value)}
          InputLabelProps={{ shrink: true }}
        />

        <TextField
          size="small"
          type="date"
          label="Nộp đến ngày"
          value={appliedTo}
          onChange={(e) => setAppliedTo(e.target.value)}
          InputLabelProps={{ shrink: true }}
        />

        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel>Trạng thái</InputLabel>
          <Select
            value={statusFilter}
            label="Trạng thái"
            onChange={(e) => setStatusFilter(e.target.value as CandidateStatus | 'all')}
            IconComponent={ExpandMore}
          >
            <MenuItem value="all">Tất cả trạng thái</MenuItem>
            {STATUS_ORDER.map((s) => (
              <MenuItem key={s} value={s}>
                <Stack direction="row" alignItems="center" spacing={1.25}>
                  <Box
                    sx={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      bgcolor: STATUS_CONFIG[s].color,
                      ml: 0.5
                    }}
                  />
                  <Typography variant="body2" sx={{ pr: 0.5 }}>
                    {STATUS_CONFIG[s].label}
                  </Typography>
                </Stack>
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel>Sắp xếp</InputLabel>
          <Select
            value={sortOrder}
            label="Sắp xếp"
            onChange={(e) => setSortOrder(e.target.value as CandidateSortOrder)}
            IconComponent={ExpandMore}
          >
            <MenuItem value="newest">Nộp mới nhất</MenuItem>
            <MenuItem value="oldest">Nộp sớm nhất</MenuItem>
          </Select>
        </FormControl>
      </Stack>

      {/* List */}
      {isLoading ? (
        <Box display="flex" justifyContent="center" py={6}>
          <CircularProgress />
        </Box>
      ) : isError ? (
        <Alert severity="error" sx={{ borderRadius: 2 }}>
          Không thể tải danh sách ứng viên. Vui lòng thử lại.
        </Alert>
      ) : candidates.length === 0 ? (
        <Box
          sx={{
            textAlign: 'center',
            py: 8,
            px: 3,
            bgcolor: alpha(theme.palette.grey[500], 0.04),
            borderRadius: 3,
            border: `1.5px dashed ${alpha(theme.palette.divider, 0.8)}`
          }}
        >
          <PersonOff sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
          <Typography variant="subtitle1" fontWeight={600} color="text.secondary">
            Chưa có ứng viên nào
          </Typography>
          <Typography variant="body2" color="text.disabled" mt={0.5}>
            {search || statusFilter !== 'all'
              ? 'Thử thay đổi bộ lọc để xem thêm kết quả'
              : 'Ứng viên sẽ xuất hiện tại đây khi họ nộp đơn qua app mobile'}
          </Typography>
        </Box>
      ) : (
        <Stack spacing={1.5}>
          {candidates.map((item) => (
            <CandidateCard
              key={item.applicationId}
              item={item}
              onViewProfile={() => handleViewProfile(item)}
              onUpdateStatus={() => handleUpdateStatus(item)}
              onRetryAi={() => retryAiMutation.mutate(item.applicationId)}
              onViewCv={() => {
                setSelectedCandidateForCv(item);
                setCvDrawerOpen(true);
              }}
              isUpdating={updateMutation.isPending}
              isRetryingAi={retryAiMutation.isPending && retryAiMutation.variables === item.applicationId}
            />
          ))}
        </Stack>
      )}

      {/* Modals */}
      <CandidateProfileModal
        open={profileModalOpen}
        candidate={selectedCandidateForProfile}
        onClose={() => {
          setProfileModalOpen(false);
          setSelectedCandidateForProfile(null);
        }}
        onRetryAi={(applicationId) => retryAiMutation.mutate(applicationId)}
        isRetryingAi={retryAiMutation.isPending}
      />

      <UpdateCandidateStatusDialog
        open={statusDialogOpen}
        currentStatus={selectedCandidateForStatus?.status ?? 'applied'}
        onClose={() => {
          setStatusDialogOpen(false);
          setSelectedCandidateForStatus(null);
        }}
        onConfirm={handleConfirmStatusUpdate}
        isPending={updateMutation.isPending}
      />

      <CvViewerDrawer
        open={cvDrawerOpen}
        applicationId={selectedCandidateForCv?.applicationId ?? null}
        candidateName={selectedCandidateForCv?.candidate.fullName ?? null}
        onClose={() => {
          setCvDrawerOpen(false);
          setSelectedCandidateForCv(null);
        }}
      />
    </Box>
  );
};

export default JobCandidatesTab;
