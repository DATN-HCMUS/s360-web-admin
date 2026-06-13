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
﻿import { useCallback, useMemo, useState } from 'react';
import { Box, Button, Chip, CircularProgress, Collapse, FormControl, FormControlLabel, InputAdornment, InputLabel, MenuItem, Popover, Select, Stack, Switch, TextField, Tooltip, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { ExpandLess, ExpandMore, PersonOff, Search, Settings } from '@mui/icons-material';
import { DndContext, DragOverlay } from '@dnd-kit/core';
import { useJobCandidatesBoard } from '../hooks/useJobCandidatesBoard';
import { PIPELINE_STAGES, STATUS_CONFIG } from '../model/candidatesConfig';
import KanbanCard from './KanbanCard';
import KanbanColumn from './KanbanColumn';
import TerminalRow from './TerminalRow';
import { CandidateProfileModal } from './CandidateProfileModal';
import { UpdateCandidateStatusDialog } from './UpdateCandidateStatusDialog';
import { DataErrorState } from 'shared/ui/components/DataStates';
import { useTranslation } from 'react-i18next';

const COLUMN_TOGGLE_STORAGE_KEY = 'hr_candidates_visible_columns';
const loadVisibleColumns = (): Set<string> => {
  try {
    const stored = localStorage.getItem(COLUMN_TOGGLE_STORAGE_KEY);
    if (stored) {
      const arr = JSON.parse(stored) as string[];
      return new Set(arr);
    }
  } catch { /* ignore */ }
  return new Set(PIPELINE_STAGES);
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
const saveVisibleColumns = (columns: Set<string>) => {
  localStorage.setItem(COLUMN_TOGGLE_STORAGE_KEY, JSON.stringify([...columns]));
};

interface JobCandidatesTabProps { jobId: string; }

const JobCandidatesTab = ({ jobId }: JobCandidatesTabProps) => {
  const { t } = useTranslation();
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
  const {
    searchInput, setSearchInput,
    appliedFrom, setAppliedFrom,
    appliedTo, setAppliedTo,
    sortOrder, setSortOrder,
    showTerminal, setShowTerminal,
    activeItem, overId,
    profileModalOpen, selectedCandidateForProfile,
    statusDialogOpen, selectedCandidateForStatus,
    sensors,
    isLoading, isError,
    byStage, terminalCandidates, total, allCountsByStage,
    updateMutation, retryAiMutation,
    handleViewProfile, handleUpdateStatus, handleConfirmStatusUpdate,
    handleDragStart, handleDragOver, handleDragEnd,
    closeProfileModal, closeStatusDialog
  } = useJobCandidatesBoard(jobId);

  // Column visibility toggle
  const [visibleColumns, setVisibleColumns] = useState<Set<string>>(loadVisibleColumns);
  const [columnMenuAnchor, setColumnMenuAnchor] = useState<HTMLElement | null>(null);

  const handleToggleColumn = useCallback((stage: string) => {
    setVisibleColumns(prev => {
      const next = new Set(prev);
      if (next.has(stage)) {
        if (next.size <= 2) return prev; // keep at least 2 columns
        next.delete(stage);
      } else {
        next.add(stage);
      }
      saveVisibleColumns(next);
      return next;
    });
  }, []);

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
  const visibleStages = useMemo(
    () => PIPELINE_STAGES.filter(s => visibleColumns.has(s)),
    [visibleColumns]
  );

  return (
    <Box>
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2.5}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Typography variant="h6" fontWeight={700}>Danh sách ứng viên</Typography>
          {!isLoading && (
            <Chip
              label={total + ' người'}
              size="small"
              sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: 'primary.main', fontWeight: 700, height: 22, fontSize: '0.72rem' }}
            />
          )}
        </Stack>
        <Tooltip title="Tùy chỉnh cột hiển thị">
          <Button
            size="small"
            variant="outlined"
            startIcon={<Settings sx={{ fontSize: 16 }} />}
            onClick={(e) => setColumnMenuAnchor(e.currentTarget)}
            sx={{ borderRadius: 2, minWidth: 36, px: 1.5 }}
          >
            Cột
          </Button>
        </Tooltip>
        <Popover
          open={Boolean(columnMenuAnchor)}
          anchorEl={columnMenuAnchor}
          onClose={() => setColumnMenuAnchor(null)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          PaperProps={{ sx: { p: 1.5, minWidth: 200, borderRadius: 3 } }}
        >
          <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ mb: 1, display: 'block' }}>
            Hiển thị cột (tối thiểu 2)
          </Typography>
          <Stack spacing={0.5}>
            {PIPELINE_STAGES.map(stage => (
              <FormControlLabel
                key={stage}
                control={
                  <Switch
                    size="small"
                    checked={visibleColumns.has(stage)}
                    onChange={() => handleToggleColumn(stage)}
                    disabled={visibleColumns.has(stage) && visibleColumns.size <= 2}
                  />
                }
                label={
                  <Typography variant="body2" fontSize="0.82rem">
                    {STATUS_CONFIG[stage]?.label ?? stage}
                  </Typography>
                }
                sx={{ m: 0 }}
              />
            ))}
          </Stack>
        </Popover>
      </Stack>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} mb={2.5} flexWrap="wrap">
        <TextField
          size="small"
          placeholder={t("jobs.searchCandidates")}
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 18, color: 'text.disabled' }} /></InputAdornment> }}
          sx={{ flex: 1, maxWidth: 320 }}
        />
        <TextField size="small" type="date" label={t("fields.appliedFrom")} value={appliedFrom} onChange={(e) => setAppliedFrom(e.target.value)} InputLabelProps={{ shrink: true }} />
        <TextField size="small" type="date" label={t("fields.appliedTo")} value={appliedTo}   onChange={(e) => setAppliedTo(e.target.value)}   InputLabelProps={{ shrink: true }} />
        <FormControl size="small" sx={{ minWidth: 165 }}>
          <InputLabel>Sắp xếp</InputLabel>
          <Select value={sortOrder} label={t("fields.sortOrder")} onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest')} IconComponent={ExpandMore}>
            <MenuItem value="newest">Nộp mới nhất</MenuItem>
            <MenuItem value="oldest">Nộp sớm nhất</MenuItem>
          </Select>
        </FormControl>
      </Stack>

      {isLoading ? (
        <Box display="flex" justifyContent="center" py={6}><CircularProgress /></Box>
      ) : isError ? (
        <DataErrorState message={t("jobs.candidatesLoadError")} sx={{ p: 0 }} />
      ) : total === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8, px: 3, bgcolor: alpha(theme.palette.grey[500], 0.04), borderRadius: 3, border: `1.5px dashed ${alpha(theme.palette.divider, 0.8)}` }}>
          <PersonOff sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
          <Typography variant="subtitle1" fontWeight={600} color="text.secondary">Chưa có ứng viên nào</Typography>
          <Typography variant="body2" color="text.disabled" mt={0.5}>
            {searchInput ? 'Thử thay đổi từ khoá tìm kiếm' : 'Ứng viên sẽ xuất hiện tại đây khi họ nộp đơn qua app mobile'}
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
        <DndContext sensors={sensors} onDragStart={handleDragStart} onDragOver={handleDragOver} onDragEnd={handleDragEnd}>
          <Box sx={{ overflowX: 'auto', pb: 1.5 }}>
            <Stack direction="row" spacing={1.5} sx={{ minWidth: 'max-content', alignItems: 'flex-start' }}>
              {visibleStages.map((stage) => (
                <KanbanColumn
                  key={stage}
                  stage={stage}
                  candidates={byStage[stage]}
                  allCount={allCountsByStage[stage]}
                  onViewProfile={handleViewProfile}
                  onUpdateStatus={handleUpdateStatus}
                  onRetryAi={(id) => retryAiMutation.mutate(id)}
                  isUpdating={updateMutation.isPending}
                  retryingId={retryAiMutation.isPending ? (retryAiMutation.variables as string) : null}
                  isOver={
                    overId !== null && (
                      PIPELINE_STAGES.includes(overId as typeof stage)
                        ? overId === stage
                        : byStage[stage].some((c) => c.applicationId === overId)
                    )
                  }
                />
              ))}
            </Stack>
          </Box>
          <DragOverlay>
            {activeItem ? (
              <KanbanCard
                item={activeItem}
                onViewProfile={() => {}}
                onUpdateStatus={() => {}}
                onRetryAi={() => {}}
                isUpdating={false}
                isRetryingAi={false}
                overlay
              />
            ) : null}
          </DragOverlay>
        </DndContext>
      )}

      {terminalCandidates.length > 0 && (
        <Box mt={2.5}>
          <Button
            size="small"
            endIcon={showTerminal ? <ExpandLess /> : <ExpandMore />}
            onClick={() => setShowTerminal((p) => !p)}
            sx={{ color: 'text.secondary', fontWeight: 600 }}
          >
            {showTerminal ? 'Ẩn' : 'Hiện'} ứng viên đã kết thúc ({terminalCandidates.length})
          </Button>
          <Collapse in={showTerminal}>
            <Stack spacing={1} mt={1.5}>
              {terminalCandidates.map((item) => (
                <TerminalRow key={item.applicationId} item={item} onViewProfile={() => handleViewProfile(item)} />
              ))}
            </Stack>
          </Collapse>
        </Box>
      )}

      <CandidateProfileModal
        open={profileModalOpen}
        candidate={selectedCandidateForProfile}
        onClose={closeProfileModal}
        onRetryAi={(applicationId) => retryAiMutation.mutate(applicationId)}
        isRetryingAi={retryAiMutation.isPending}
      />
      <UpdateCandidateStatusDialog
        open={statusDialogOpen}
        currentStatus={selectedCandidateForStatus?.status ?? 'applied'}
        onClose={closeStatusDialog}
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