import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  InputAdornment,
  InputLabel,
  MenuItem,
  Popover,
  Select,
  Stack,
  Switch,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { CalendarToday, ExpandLess, ExpandMore, PersonOff, Search, Settings } from '@mui/icons-material';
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
  } catch {
    /* ignore */
  }
  return new Set(PIPELINE_STAGES);
};
const saveVisibleColumns = (columns: Set<string>) => {
  localStorage.setItem(COLUMN_TOGGLE_STORAGE_KEY, JSON.stringify([...columns]));
};

interface JobCandidatesTabProps {
  jobId: string;
}

const JobCandidatesTab = ({ jobId }: JobCandidatesTabProps) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const navigate = useNavigate();
  const {
    searchInput,
    setSearchInput,
    appliedFrom,
    setAppliedFrom,
    appliedTo,
    setAppliedTo,
    sortOrder,
    setSortOrder,
    showTerminal,
    setShowTerminal,
    activeItem,
    overId,
    profileModalOpen,
    selectedCandidateForProfile,
    statusDialogOpen,
    selectedCandidateForStatus,
    interviewPromptCandidate,
    setInterviewPromptCandidate,
    sensors,
    isLoading,
    isError,
    byStage,
    terminalCandidates,
    total,
    allCountsByStage,
    updateMutation,
    retryAiMutation,
    handleViewProfile,
    handleUpdateStatus,
    handleConfirmStatusUpdate,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
    closeProfileModal,
    closeStatusDialog
  } = useJobCandidatesBoard(jobId);

  // Column visibility toggle
  const [visibleColumns, setVisibleColumns] = useState<Set<string>>(loadVisibleColumns);
  const [columnMenuAnchor, setColumnMenuAnchor] = useState<HTMLElement | null>(null);

  const handleToggleColumn = useCallback((stage: string) => {
    setVisibleColumns((prev) => {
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

  const visibleStages = useMemo(() => PIPELINE_STAGES.filter((s) => visibleColumns.has(s)), [visibleColumns]);

  return (
    <Box>
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2.5}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Typography variant="h6" fontWeight={700}>
            {t('jobDetail.candidates.title', 'Danh sách ứng viên')}
          </Typography>
          {!isLoading && (
            <Chip
              label={t('jobDetail.candidates.count', '{{count}} ứng viên', { count: total })}
              size="small"
              sx={{
                bgcolor: alpha(theme.palette.primary.main, 0.1),
                color: 'primary.main',
                fontWeight: 700,
                height: 22,
                fontSize: '0.72rem'
              }}
            />
          )}
        </Stack>
        <Tooltip title={t('jobDetail.candidates.customizeCols', 'Tùy chỉnh cột hiển thị')}>
          <Button
            size="small"
            variant="outlined"
            startIcon={<Settings sx={{ fontSize: 16 }} />}
            onClick={(e) => setColumnMenuAnchor(e.currentTarget)}
            sx={{ borderRadius: 2, minWidth: 36, px: 1.5 }}
          >
            {t('jobDetail.candidates.colsBtn', 'Cột')}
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
            {t('jobDetail.candidates.colsPopoverTitle', 'Hiển thị cột (tối thiểu 2)')}
          </Typography>
          <Stack spacing={0.5}>
            {PIPELINE_STAGES.map((stage) => (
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
                    {t('job.candidateStatus.' + stage, STATUS_CONFIG[stage]?.label ?? stage)}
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
          placeholder={t('jobs.searchCandidates')}
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search sx={{ fontSize: 18, color: 'text.disabled' }} />
              </InputAdornment>
            )
          }}
          sx={{ flex: 1, maxWidth: 320 }}
        />
        <TextField
          size="small"
          type="date"
          label={t('fields.appliedFrom')}
          value={appliedFrom}
          onChange={(e) => setAppliedFrom(e.target.value)}
          InputLabelProps={{ shrink: true }}
        />
        <TextField
          size="small"
          type="date"
          label={t('fields.appliedTo')}
          value={appliedTo}
          onChange={(e) => setAppliedTo(e.target.value)}
          InputLabelProps={{ shrink: true }}
        />
        <FormControl size="small" sx={{ minWidth: 165 }}>
          <InputLabel>{t('job.sortBy', 'Sắp xếp')}</InputLabel>
          <Select
            value={sortOrder}
            label={t('fields.sortOrder')}
            onChange={(e) => setSortOrder(e.target.value as any)}
            IconComponent={ExpandMore}
          >
            <MenuItem value="newest">{t('jobDetail.candidates.sortNewest', 'Nộp mới nhất')}</MenuItem>
            <MenuItem value="oldest">{t('jobDetail.candidates.sortOldest', 'Nộp sớm nhất')}</MenuItem>
            <MenuItem value="gpa_desc">{t('jobDetail.candidates.gpaDesc', 'GPA cao nhất')}</MenuItem>
            <MenuItem value="gpa_asc">{t('jobDetail.candidates.gpaAsc', 'GPA thấp nhất')}</MenuItem>
          </Select>
        </FormControl>
      </Stack>

      {isLoading ? (
        <Box display="flex" justifyContent="center" py={6}>
          <CircularProgress />
        </Box>
      ) : isError ? (
        <DataErrorState message={t('hr.jobDetail.candidatesLoadError', 'Không thể tải danh sách ứng viên.')} sx={{ p: 0 }} />
      ) : total === 0 ? (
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
            {t('jobDetail.candidates.emptyTitle', 'Chưa có ứng viên nào')}
          </Typography>
          <Typography variant="body2" color="text.disabled" mt={0.5}>
            {searchInput 
              ? t('jobDetail.candidates.emptySearchHint', 'Thử thay đổi từ khoá tìm kiếm') 
              : t('jobDetail.candidates.emptyHint', 'Ứng viên sẽ xuất hiện tại đây khi họ nộp đơn qua app mobile')}
          </Typography>
        </Box>
      ) : (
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
                    overId !== null &&
                    (PIPELINE_STAGES.includes(overId as typeof stage)
                      ? overId === stage
                      : byStage[stage].some((c) => c.applicationId === overId))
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
            {t('jobDetail.candidates.toggleTerminal', '{{action}} ứng viên đã kết thúc ({{count}})', {
              action: showTerminal ? t('common.hide', 'Ẩn') : t('common.show', 'Hiện'),
              count: terminalCandidates.length
            })}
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

      <Dialog
        open={Boolean(interviewPromptCandidate)}
        onClose={() => setInterviewPromptCandidate(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>
          {t('jobDetail.candidates.createInterviewPromptTitle', 'Tạo lịch phỏng vấn ngay?')}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            {t(
              'jobDetail.candidates.createInterviewPromptMessage',
              `Ứng viên ${interviewPromptCandidate?.candidate?.fullName || ''} đã được chuyển sang trạng thái Phỏng vấn. Bạn có muốn tạo lịch phỏng vấn cho ứng viên này ngay không?`
            )}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 1 }}>
          <Button onClick={() => setInterviewPromptCandidate(null)} color="inherit">
            {t('common.later', 'Để sau')}
          </Button>
          <Button
            variant="contained"
            color="primary"
            startIcon={<CalendarToday />}
            onClick={() => {
              const appId = interviewPromptCandidate?.applicationId;
              setInterviewPromptCandidate(null);
              if (appId) {
                navigate(`/hr/interviews?jobId=${jobId}&applicationId=${appId}&create=true`);
              }
            }}
          >
            {t('jobDetail.candidates.createInterviewBtn', 'Đặt lịch ngay')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default JobCandidatesTab;
