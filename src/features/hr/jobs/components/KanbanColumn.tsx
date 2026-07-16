import { Box, Chip, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { CandidateItem, CandidateUpdatableStatus } from '../model/types';
import { STATUS_CONFIG } from '../model/candidatesConfig';
import KanbanCard from './KanbanCard';
import { useTranslation } from 'react-i18next';

interface KanbanColumnProps {
  stage: CandidateUpdatableStatus;
  candidates: CandidateItem[];
  allCount: number;
  onViewProfile: (item: CandidateItem) => void;
  onUpdateStatus: (item: CandidateItem) => void;
  onRetryAi: (applicationId: string) => void;
  isUpdating: boolean;
  retryingId: string | null;
  isOver: boolean;
}

const KanbanColumn = ({
  stage,
  candidates,
  allCount,
  onViewProfile,
  onUpdateStatus,
  onRetryAi,
  isUpdating,
  retryingId,
  isOver
}: KanbanColumnProps) => {
  const { t } = useTranslation();
  const cfg = STATUS_CONFIG[stage];
  const { setNodeRef } = useDroppable({ id: stage });
  const isFiltered = candidates.length !== allCount;

  return (
    <Box
      sx={{
        minWidth: 256,
        maxWidth: 272,
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 2.5,
        border: '1.5px solid',
        borderColor: isOver ? cfg.color : alpha(cfg.color, 0.25),
        bgcolor: isOver ? alpha(cfg.bg, 0.55) : alpha(cfg.bg, 0.28),
        overflow: 'hidden',
        transition: 'border-color 0.15s, background-color 0.15s',
        flexShrink: 0
      }}
    >
      <Box sx={{ px: 1.75, py: 1.1, borderBottom: `2px solid ${alpha(cfg.color, isOver ? 0.6 : 0.25)}`, bgcolor: alpha(cfg.bg, 0.55) }}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: cfg.color, flexShrink: 0 }} />
          <Typography variant="body2" fontWeight={700} sx={{ flex: 1, color: 'text.primary', fontSize: '0.82rem' }}>
            {t('job.candidateStatus.' + stage, cfg.label)}
          </Typography>
          <Chip
            label={isFiltered ? `${candidates.length}/${allCount}` : allCount}
            size="small"
            sx={{
              height: 20,
              fontSize: '0.68rem',
              fontWeight: 700,
              bgcolor: alpha(cfg.color, 0.15),
              color: cfg.color,
              border: `1px solid ${alpha(cfg.color, 0.3)}`
            }}
          />
        </Stack>
      </Box>
      <Box
        ref={setNodeRef}
        sx={{
          flex: 1,
          overflowY: 'auto',
          p: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
          minHeight: 72,
          maxHeight: { xs: 340, md: 420, lg: 'calc(100vh - 380px)' }
        }}
      >
        <SortableContext items={candidates.map((c) => c.applicationId)} strategy={verticalListSortingStrategy}>
          {candidates.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 3, borderRadius: 1.5, border: `1.5px dashed ${alpha(cfg.color, 0.25)}` }}>
              <Typography variant="caption" color="text.disabled">
                {t('common.empty', 'Trống')}
              </Typography>
            </Box>
          ) : (
            candidates.map((item) => (
              <KanbanCard
                key={item.applicationId}
                item={item}
                onViewProfile={() => onViewProfile(item)}
                onUpdateStatus={() => onUpdateStatus(item)}
                onRetryAi={() => onRetryAi(item.applicationId)}
                isUpdating={isUpdating}
                isRetryingAi={retryingId === item.applicationId}
              />
            ))
          )}
        </SortableContext>
      </Box>
    </Box>
  );
};

export default KanbanColumn;
