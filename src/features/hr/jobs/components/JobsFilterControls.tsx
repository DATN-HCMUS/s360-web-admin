import { Box, IconButton, InputBase, MenuItem, Select, type SelectChangeEvent } from '@mui/material';
import { alpha, type Theme } from '@mui/material/styles';
import { Close, Search } from '@mui/icons-material';
import FilterBar from 'shared/ui/components/FilterBar';
import type { HrJobStatus } from '../model/types';

interface JobsFilterControlsProps {
  theme: Theme;
  t: (key: string, fallback?: string) => string;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  statusFilter: HrJobStatus | 'all';
  onStatusFilterChange: (event: SelectChangeEvent<string>) => void;
  sortBy: string;
  onSortByChange: (value: string) => void;
}

const JobsFilterControls = ({
  theme,
  t,
  searchQuery,
  onSearchQueryChange,
  statusFilter,
  onStatusFilterChange,
  sortBy,
  onSortByChange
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
        transition: 'all 0.2s ease-in-out',
        bgcolor: 'background.paper',
        '&:focus-within': {
          borderColor: 'primary.main',
          boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.15)}`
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
      {searchQuery && (
        <IconButton size="small" onClick={() => onSearchQueryChange('')} sx={{ p: 0.5, color: 'text.secondary' }}>
          <Close fontSize="small" />
        </IconButton>
      )}
    </Box>

    <Select
      value={statusFilter}
      onChange={onStatusFilterChange}
      size="small"
      displayEmpty
      sx={{
        minWidth: 160,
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

    <Select
      value={sortBy}
      onChange={(e) => onSortByChange(e.target.value)}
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
      <MenuItem value="created_at_desc">{t('job.sortNewest', 'Mới đăng nhất')}</MenuItem>
      <MenuItem value="created_at_asc">{t('job.sortOldest', 'Cũ nhất')}</MenuItem>
      <MenuItem value="deadline_asc">{t('job.sortDeadline', 'Hạn nộp sắp tới')}</MenuItem>
      <MenuItem value="apply_count_desc">{t('job.sortApplicants', 'Nhiều ứng viên nhất')}</MenuItem>
      <MenuItem value="title_asc">{t('job.sortTitle', 'Tên công việc A-Z')}</MenuItem>
    </Select>
  </FilterBar>
);

export default JobsFilterControls;
