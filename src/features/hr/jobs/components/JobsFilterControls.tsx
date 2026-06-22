import { Box, Button, InputBase, MenuItem, Select, type SelectChangeEvent } from '@mui/material';
import { alpha, type Theme } from '@mui/material/styles';
import { Search, Tune } from '@mui/icons-material';
import FilterBar from 'shared/ui/components/FilterBar';
import type { HrJobStatus } from '../model/types';

interface JobsFilterControlsProps {
  theme: Theme;
  t: (key: string, fallback?: string) => string;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  statusFilter: HrJobStatus | 'all';
  onStatusFilterChange: (event: SelectChangeEvent<string>) => void;
}

const JobsFilterControls = ({
  theme,
  t,
  searchQuery,
  onSearchQueryChange,
  statusFilter,
  onStatusFilterChange
}: JobsFilterControlsProps) => (
  <FilterBar sticky topOffset={10}>
    <Box
      sx={{
        flex: 1,
        minWidth: 260,
        display: 'flex',
        alignItems: 'center',
        px: 1.5,
        py: 0.5,
        borderRadius: 2,
        border: '1px solid',
        borderColor: 'divider',
        '&:focus-within': {
          borderColor: 'primary.main',
          boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.15)}`
        }
      }}
    >
      <Search sx={{ color: 'text.secondary', mr: 1 }} />
      <InputBase
        fullWidth
        placeholder={t('job.searchPlaceholder')}
        value={searchQuery}
        onChange={(e) => onSearchQueryChange(e.target.value)}
        sx={{ fontSize: '0.95rem' }}
      />
    </Box>

    <Select
      value={statusFilter}
      onChange={onStatusFilterChange}
      size="small"
      displayEmpty
      sx={{
        minWidth: 180,
        borderRadius: 2,
        '& .MuiOutlinedInput-notchedOutline': {
          borderColor: 'divider'
        }
      }}
    >
      <MenuItem value="all">{t('job.allStatuses')}</MenuItem>
      <MenuItem value="active">{t('job.active')}</MenuItem>
      <MenuItem value="pending">{t('job.pending')}</MenuItem>
      <MenuItem value="expired">{t('job.expired')}</MenuItem>
      <MenuItem value="draft">{t('job.draft')}</MenuItem>
    </Select>

    <Button
      variant="outlined"
      startIcon={<Tune />}
      sx={{
        borderRadius: 2,
        textTransform: 'none',
        fontWeight: 600,
        px: 3,
        borderColor: 'divider',
        color: 'text.primary',
        '&:hover': {
          borderColor: 'primary.main',
          bgcolor: alpha(theme.palette.primary.main, 0.04)
        }
      }}
    >
      {t('job.advancedFilter')}
    </Button>
  </FilterBar>
);

export default JobsFilterControls;
