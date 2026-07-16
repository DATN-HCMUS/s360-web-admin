import { Stack, Avatar, Typography, Chip } from '@mui/material';
import { useTheme, alpha } from '@mui/material/styles';
import type { CandidateItem, CandidateStatus } from '../model/types';
import { STATUS_CONFIG, formatCandidateDate } from '../model/candidatesConfig';
import { useTranslation } from 'react-i18next';

interface TerminalRowProps {
  item: CandidateItem;
  onViewProfile: () => void;
}

const TerminalRow = ({ item, onViewProfile }: TerminalRowProps) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const cfg = STATUS_CONFIG[item.status as CandidateStatus] ?? STATUS_CONFIG.applied;
  const displayName = item.candidate.fullName?.trim() || item.candidate.email || t('common.candidate', 'Ứng viên');
  const initials = displayName
    .split(' ')
    .map((n: string) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <Stack
      direction="row"
      spacing={1.5}
      alignItems="center"
      onClick={onViewProfile}
      sx={{
        p: 1.25,
        borderRadius: 2,
        cursor: 'pointer',
        border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
        bgcolor: 'background.paper',
        '&:hover': { bgcolor: alpha(theme.palette.action.hover, 0.5) }
      }}
    >
      <Avatar
        src={item.candidate.avatarUrl ?? undefined}
        sx={{
          width: 32,
          height: 32,
          bgcolor: alpha(theme.palette.primary.main, 0.12),
          fontSize: 12,
          color: 'primary.main',
          fontWeight: 700
        }}
      >
        {!item.candidate.avatarUrl && initials}
      </Avatar>
      <Typography variant="body2" fontWeight={500} sx={{ flex: 1 }} noWrap>
        {displayName}
      </Typography>
      <Chip
        label={t('job.candidateStatus.' + item.status, cfg.label)}
        size="small"
        sx={{
          bgcolor: cfg.bg,
          color: cfg.color,
          fontWeight: 600,
          fontSize: '0.68rem',
          height: 20,
          border: `1px solid ${alpha(cfg.color, 0.3)}`
        }}
      />
      <Typography variant="caption" color="text.disabled">
        {formatCandidateDate(item.appliedAt)}
      </Typography>
    </Stack>
  );
};

export default TerminalRow;
