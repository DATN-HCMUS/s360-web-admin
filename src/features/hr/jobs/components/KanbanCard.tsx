/* eslint-disable mui-theme-tokens/prefer-sx-over-style -- the draggable Paper needs dnd-kit's
   CSS.Transform inline style; sx can't carry the rapidly-updating drag transform. */
import { Box, Stack, Typography, Avatar, Paper, IconButton, Tooltip } from '@mui/material';
import { useTheme, alpha } from '@mui/material/styles';
import { CalendarMonth, Edit as EditIcon, DragIndicator } from '@mui/icons-material';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { CandidateItem } from '../model/types';
import { AiScoreChip } from './AiScoreChip';
import { formatCandidateDate } from '../model/candidatesConfig';
import { useTranslation } from 'react-i18next';

interface KanbanCardProps {
  item: CandidateItem;
  onViewProfile: () => void;
  onUpdateStatus: () => void;
  onRetryAi: () => void;
  isUpdating: boolean;
  isRetryingAi: boolean;
  overlay?: boolean;
}

const KanbanCard = ({ item, onViewProfile, onUpdateStatus, onRetryAi, isUpdating, isRetryingAi, overlay = false }: KanbanCardProps) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const { candidate, appliedAt } = item;

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.applicationId,
    disabled: overlay
  });

  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.3 : 1 };

  const displayName = candidate.fullName?.trim() || candidate.email || t('common.candidate', 'Ứng viên');
  const initials = displayName
    .split(' ')
    .map((n: string) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <Paper
      ref={!overlay ? setNodeRef : undefined}
      style={!overlay ? style : undefined}
      elevation={overlay ? 6 : 0}
      sx={{
        border: '1px solid',
        borderColor: overlay ? 'primary.light' : alpha(theme.palette.divider, 0.7),
        borderRadius: 2,
        p: 1.5,
        cursor: overlay ? 'grabbing' : 'pointer',
        bgcolor: 'background.paper',
        transition: 'box-shadow 0.15s, border-color 0.15s',
        ...(overlay && { boxShadow: `0 8px 24px ${alpha(theme.palette.common.black, 0.18)}` }),
        '&:hover': !overlay ? { borderColor: 'primary.light', boxShadow: `0 2px 10px ${alpha(theme.palette.primary.main, 0.1)}` } : {}
      }}
      onClick={!overlay ? onViewProfile : undefined}
    >
      <Stack direction="row" spacing={1.25} alignItems="flex-start">
        {!overlay && (
          <Box
            {...attributes}
            {...listeners}
            sx={{
              color: 'text.disabled',
              cursor: 'grab',
              mt: 0.3,
              flexShrink: 0,
              '&:hover': { color: 'text.secondary' },
              touchAction: 'none'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <DragIndicator sx={{ fontSize: 16 }} />
          </Box>
        )}
        <Avatar
          src={candidate.avatarUrl ?? undefined}
          alt={displayName}
          sx={{
            width: 36,
            height: 36,
            bgcolor: alpha(theme.palette.primary.main, 0.14),
            color: 'primary.main',
            fontWeight: 700,
            fontSize: 13,
            flexShrink: 0
          }}
        >
          {!candidate.avatarUrl && initials}
        </Avatar>
        <Box flex={1} minWidth={0}>
          <Typography variant="body2" fontWeight={600} noWrap sx={{ lineHeight: 1.3, mb: 0.35 }}>
            {displayName}
          </Typography>
          <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" mb={0.3}>
            {/* <AiScoreChip
              score={item.aiMatchScore}
              aiStatus={item.aiStatus}
              assessable={item.aiFeedback?.assessable}
              onRetry={item.aiStatus === 'FAILED' ? onRetryAi : undefined}
              retrying={isRetryingAi}
            /> */}
            <Stack direction="row" alignItems="center" spacing={0.3}>
              <CalendarMonth sx={{ fontSize: 11, color: 'text.disabled' }} />
              <Typography variant="caption" color="text.disabled" sx={{ fontSize: '0.66rem' }}>
                {formatCandidateDate(appliedAt)}
              </Typography>
            </Stack>
          </Stack>
          {candidate.email && (
            <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block', fontSize: '0.68rem' }}>
              {candidate.email}
            </Typography>
          )}
        </Box>
        {!overlay && (
          <Tooltip title={t('jobs.updateStatus')}>
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onUpdateStatus();
              }}
              disabled={isUpdating}
              sx={{ color: 'text.secondary', flexShrink: 0, mt: -0.25 }}
            >
              <EditIcon sx={{ fontSize: 15 }} />
            </IconButton>
          </Tooltip>
        )}
      </Stack>
    </Paper>
  );
};

export default KanbanCard;
