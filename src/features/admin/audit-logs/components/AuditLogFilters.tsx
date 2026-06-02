import {
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField
} from '@mui/material';
import { FilterAlt, Refresh } from '@mui/icons-material';
import SectionCard from 'shared/ui/components/SectionCard';
import { ACTION_LABEL_MAP, ACTION_OPTIONS, ACTOR_ROLE_OPTIONS, RESOURCE_TYPE_OPTIONS } from '../constants/auditLogUi';

interface AuditLogFiltersProps {
  filterAction: string;
  onFilterActionChange: (value: string) => void;
  filterResourceType: string;
  onFilterResourceTypeChange: (value: string) => void;
  filterActorRole: string;
  onFilterActorRoleChange: (value: string) => void;
  filterActorAccountId: string;
  onFilterActorAccountIdChange: (value: string) => void;
  filterFrom: string;
  onFilterFromChange: (value: string) => void;
  filterTo: string;
  onFilterToChange: (value: string) => void;
  hasActiveFilters: boolean;
  onReset: () => void;
  onRefresh: () => void;
}

const AuditLogFilters = ({
  filterAction,
  onFilterActionChange,
  filterResourceType,
  onFilterResourceTypeChange,
  filterActorRole,
  onFilterActorRoleChange,
  filterActorAccountId,
  onFilterActorAccountIdChange,
  filterFrom,
  onFilterFromChange,
  filterTo,
  onFilterToChange,
  hasActiveFilters,
  onReset,
  onRefresh
}: AuditLogFiltersProps) => (
  <SectionCard sx={{ mb: 2 }}>
    <Stack spacing={2}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} flexWrap="wrap" alignItems="flex-end">
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel>Loại thao tác</InputLabel>
          <Select label="Loại thao tác" value={filterAction} onChange={(e) => onFilterActionChange(e.target.value)}>
            <MenuItem value="">Tất cả</MenuItem>
            {ACTION_OPTIONS.map((action) => (
              <MenuItem key={action} value={action}>
                {ACTION_LABEL_MAP[action] ?? action}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 160 }}>
          <InputLabel>Đối tượng</InputLabel>
          <Select label="Đối tượng" value={filterResourceType} onChange={(e) => onFilterResourceTypeChange(e.target.value)}>
            <MenuItem value="">Tất cả</MenuItem>
            {RESOURCE_TYPE_OPTIONS.map((rt) => (
              <MenuItem key={rt} value={rt}>
                {rt}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 160 }}>
          <InputLabel>Vai trò</InputLabel>
          <Select label="Vai trò" value={filterActorRole} onChange={(e) => onFilterActorRoleChange(e.target.value)}>
            <MenuItem value="">Tất cả</MenuItem>
            {ACTOR_ROLE_OPTIONS.map((r) => (
              <MenuItem key={r.value} value={r.value}>
                {r.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Stack>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} flexWrap="wrap" alignItems="flex-end">
        <TextField
          size="small"
          label="Account ID người thực hiện"
          value={filterActorAccountId}
          onChange={(e) => onFilterActorAccountIdChange(e.target.value)}
          sx={{ width: 260 }}
          placeholder="Nhập Account ID..."
        />

        <TextField
          size="small"
          label="Từ ngày"
          type="date"
          value={filterFrom}
          onChange={(e) => onFilterFromChange(e.target.value)}
          slotProps={{ inputLabel: { shrink: true } }}
          sx={{ width: 160 }}
        />

        <TextField
          size="small"
          label="Đến ngày"
          type="date"
          value={filterTo}
          onChange={(e) => onFilterToChange(e.target.value)}
          slotProps={{ inputLabel: { shrink: true } }}
          sx={{ width: 160 }}
        />

        <Stack direction="row" spacing={1}>
          {hasActiveFilters && (
            <Button size="small" variant="outlined" color="inherit" startIcon={<FilterAlt />} onClick={onReset}>
              Xóa bộ lọc
            </Button>
          )}
          <Button size="small" variant="outlined" startIcon={<Refresh />} onClick={onRefresh}>
            Làm mới
          </Button>
        </Stack>
      </Stack>
    </Stack>
  </SectionCard>
);

export default AuditLogFilters;
