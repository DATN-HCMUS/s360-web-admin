import { useState } from 'react';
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
  Divider,
  Button,
} from '@mui/material';
import { useTheme, alpha } from '@mui/material/styles';
import {
  Search,
  LinkedIn,
  Language,
  Email,
  Phone,
  PictureAsPdf,
  ExpandMore,
  PersonOff,
  Description,
  Visibility as VisibilityIcon,
  Edit as EditIcon,
} from '@mui/icons-material';
import { useJobCandidatesQuery, useUpdateCandidateStatusMutation } from '../hooks/useJobCandidates';
import type { CandidateItem, CandidateStatus } from '../model/types';
import { CandidateProfileModal } from './CandidateProfileModal';
import { UpdateCandidateStatusDialog } from './UpdateCandidateStatusDialog';

// ─── Status config ──────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<CandidateStatus, { label: string; color: string; bg: string }> = {
  applied: { label: 'Đã ứng tuyển', color: '#2196F3', bg: '#E3F2FD' },
  waiting: { label: 'Chờ xét duyệt', color: '#FF9800', bg: '#FFF3E0' },
  passedcv: { label: 'Qua CV', color: '#9C27B0', bg: '#F3E5F5' },
  interview: { label: 'Phỏng vấn', color: '#00BCD4', bg: '#E0F7FA' },
  offer: { label: 'Offer', color: '#4CAF50', bg: '#E8F5E9' },
  rejected: { label: 'Từ chối', color: '#F44336', bg: '#FFEBEE' },
};

const STATUS_ORDER: CandidateStatus[] = ['applied', 'waiting', 'passedcv', 'interview', 'offer', 'rejected'];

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
        .replace(' ', 'T')                        // space → T
        .replace(/([+-])(\d{2})$/, '$1$2:00');    // +07 → +07:00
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
  jobId: string;
  onViewProfile: () => void;
  onUpdateStatus: () => void;
}

const CandidateCard = ({ item, jobId, onViewProfile, onUpdateStatus }: CandidateCardProps) => {
  const theme = useTheme();
  const { applicationId, candidate, status, appliedAt, resumeUrl, note } = item;
  const cfg = STATUS_CONFIG[status as CandidateStatus] ?? STATUS_CONFIG.applied;
  const updateMutation = useUpdateCandidateStatusMutation(jobId);

  // Determine display name — prefer full name, fallback to full email.
  const displayName = candidate.fullName?.trim() || candidate.email || 'Ứng viên';

  const initials = displayName
    .split(' ')
    .map((n: string) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  // CV: prefer application-level resumeUrl, fallback to profile resumeUrl
  const cvUrl = resumeUrl || candidate.resumeUrl;

  return (
    <Paper
      elevation={0}
      sx={{
        border: `1px solid ${alpha(theme.palette.divider, 0.7)}`,
        borderRadius: 3,
        p: 2.5,
        transition: 'all 0.2s ease',
        '&:hover': {
          borderColor: theme.palette.primary.light,
          boxShadow: `0 4px 20px ${alpha(theme.palette.primary.main, 0.08)}`,
          transform: 'translateY(-1px)',
        },
      }}
    >
      {/* ── Top row: avatar + info + action links ── */}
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
            flexShrink: 0,
          }}
        >
          {!candidate.avatarUrl && initials}
        </Avatar>

        <Box flex={1} minWidth={0}>
          {/* Name + Status badge */}
          <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap" mb={0.5}>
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
                border: `1px solid ${alpha(cfg.color, 0.3)}`,
              }}
            />
          </Stack>

          {/* Headline */}
          {candidate.headline && (
            <Typography variant="body2" color="text.secondary" noWrap mb={0.5}>
              {candidate.headline}
            </Typography>
          )}

          {/* Contact row */}
          <Stack direction="row" spacing={2} flexWrap="wrap" mt={0.5} alignItems="center">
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
            <Typography variant="caption" color="text.disabled">
              Ứng tuyển {formatDate(appliedAt)}
            </Typography>
          </Stack>
        </Box>

        {/* Action icon links + View Profile + Update Status */}
        <Stack direction="row" spacing={0.5} alignItems="center" flexShrink={0}>
          <Tooltip title="Xem hồ sơ">
            <IconButton
              size="small"
              onClick={onViewProfile}
              sx={{ color: theme.palette.primary.main }}
            >
              <VisibilityIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          {cvUrl && (
            <Tooltip title="Xem CV / Resume">
              <IconButton
                size="small"
                href={cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                sx={{ color: theme.palette.error.main }}
              >
                <PictureAsPdf fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
          {candidate.linkedinUrl && (
            <Tooltip title="LinkedIn">
              <IconButton
                size="small"
                href={candidate.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                sx={{ color: '#0077B5' }}
              >
                <LinkedIn fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
          {candidate.portfolioUrl && (
            <Tooltip title="Portfolio / Website">
              <IconButton
                size="small"
                href={candidate.portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                sx={{ color: 'text.secondary' }}
              >
                <Language fontSize="small" />
              </IconButton>
            </Tooltip>
          )}

          <Divider orientation="vertical" sx={{ height: 20, mx: 0.25 }} />

          <Tooltip title="Cập nhật trạng thái">
            <IconButton
              size="small"
              onClick={onUpdateStatus}
              disabled={updateMutation.isPending || !applicationId}
              sx={{
                color: theme.palette.text.secondary,
              }}
            >
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>

      {/* ── CV / Note section ── */}
      {(cvUrl || note) && (
        <Box
          sx={{
            mt: 1.5,
            p: 1.5,
            bgcolor: alpha(theme.palette.grey[500], 0.04),
            borderRadius: 2,
            border: `1px dashed ${alpha(theme.palette.divider, 0.6)}`,
          }}
        >
          {cvUrl && (
            <Stack direction="row" alignItems="center" spacing={1} mb={note ? 1 : 0}>
              <Description sx={{ fontSize: 16, color: theme.palette.error.light }} />
              <Typography variant="caption" color="text.secondary">
                CV đính kèm:{' '}
                <a href={cvUrl} target="_blank" rel="noopener noreferrer"
                  style={{ color: theme.palette.primary.main, fontWeight: 600 }}>
                  Xem CV
                </a>
              </Typography>
            </Stack>
          )}
          {note && (
            <Typography variant="caption" color="text.secondary" component="p">
              📝 <em>{note}</em>
            </Typography>
          )}
        </Box>
      )}
    </Paper>
  );
};

// ─── Main Tab ───────────────────────────────────────────────────────────────

interface JobCandidatesTabProps {
  jobId: string;
}

const JobCandidatesTab = ({ jobId }: JobCandidatesTabProps) => {
  const theme = useTheme();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<CandidateStatus | 'all'>('all');
  
  // Modal states
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [selectedCandidateForProfile, setSelectedCandidateForProfile] = useState<CandidateItem | null>(null);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [selectedCandidateForStatus, setSelectedCandidateForStatus] = useState<CandidateItem | null>(null);
  const updateMutation = useUpdateCandidateStatusMutation(jobId);

  const { data, isLoading, isError } = useJobCandidatesQuery(jobId, {
    search: search || undefined,
    status: statusFilter,
    page: 1,
    limit: 50,
  });

  const candidates: CandidateItem[] = data?.data?.candidates ?? [];
  const total = data?.meta?.total ?? candidates.length;

  const handleViewProfile = (candidate: CandidateItem) => {
    setSelectedCandidateForProfile(candidate);
    setProfileModalOpen(true);
  };

  const handleUpdateStatus = (candidate: CandidateItem) => {
    setSelectedCandidateForStatus(candidate);
    setStatusDialogOpen(true);
  };

  const handleConfirmStatusUpdate = (newStatus: CandidateStatus) => {
    if (selectedCandidateForStatus) {
      updateMutation.mutate(
        { applicationId: selectedCandidateForStatus.applicationId, status: newStatus },
        {
          onSuccess: () => {
            setStatusDialogOpen(false);
            setSelectedCandidateForStatus(null);
          },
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
                fontSize: '0.72rem',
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
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search sx={{ fontSize: 18, color: 'text.disabled' }} />
              </InputAdornment>
            ),
          }}
          sx={{ flex: 1, maxWidth: 360 }}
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
                      ml: 0.5,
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
            border: `1.5px dashed ${alpha(theme.palette.divider, 0.8)}`,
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
              jobId={jobId}
              onViewProfile={() => handleViewProfile(item)}
              onUpdateStatus={() => handleUpdateStatus(item)}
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
    </Box>
  );
};

export default JobCandidatesTab;
