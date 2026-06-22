import { Button, FormControl, InputLabel, MenuItem, Select, Stack, TextField } from '@mui/material';
import { FilterAlt, Refresh } from '@mui/icons-material';
import SectionCard from 'shared/ui/components/SectionCard';
import { ACTION_LABEL_MAP, ACTION_OPTIONS, RESOURCE_TYPE_OPTIONS } from '../constants/auditLogUi';
import { useTranslation } from 'react-i18next';

interface AuditLogFilterBarProps {
  filterAction: string;
  filterResourceType: string;
  filterFrom: string;
  filterTo: string;
  hasActiveFilters: boolean;
  setFilterAction: (v: string) => void;
  setFilterResourceType: (v: string) => void;
  setFilterFrom: (v: string) => void;
  setFilterTo: (v: string) => void;
  setPage: (v: number) => void;
  handleResetFilters: () => void;
  refetch: () => void;
}

export function AuditLogFilterBar({
  filterAction,
  filterResourceType,
  filterFrom,
  filterTo,
  hasActiveFilters,
  setFilterAction,
  setFilterResourceType,
  setFilterFrom,
  setFilterTo,
  setPage,
  handleResetFilters,
  refetch
}: AuditLogFilterBarProps) {
  const { t } = useTranslation();
  return (
    <SectionCard sx={{ mb: 2 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} flexWrap="wrap" alignItems="flex-end">
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel>Loại thao tác</InputLabel>
          <Select
            label={t('fields.actionType')}
            value={filterAction}
            onChange={(e) => {
              setFilterAction(e.target.value);
              setPage(0);
            }}
          >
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
          <Select
            label={t('fields.object')}
            value={filterResourceType}
            onChange={(e) => {
              setFilterResourceType(e.target.value);
              setPage(0);
            }}
          >
            <MenuItem value="">Tất cả</MenuItem>
            {RESOURCE_TYPE_OPTIONS.map((rt) => (
              <MenuItem key={rt} value={rt}>
                {rt}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <TextField
          size="small"
          label={t('fields.fromDate')}
          type="date"
          value={filterFrom}
          onChange={(e) => {
            setFilterFrom(e.target.value);
            setPage(0);
          }}
          slotProps={{ inputLabel: { shrink: true } }}
          sx={{ width: 160 }}
        />

        <TextField
          size="small"
          label={t('fields.toDate')}
          type="date"
          value={filterTo}
          onChange={(e) => {
            setFilterTo(e.target.value);
            setPage(0);
          }}
          slotProps={{ inputLabel: { shrink: true } }}
          sx={{ width: 160 }}
        />

        <Stack direction="row" spacing={1}>
          {hasActiveFilters && (
            <Button size="small" variant="outlined" color="inherit" startIcon={<FilterAlt />} onClick={handleResetFilters}>
              Xóa bộ lọc
            </Button>
          )}
          <Button size="small" variant="outlined" startIcon={<Refresh />} onClick={() => refetch()}>
            Làm mới
          </Button>
        </Stack>
      </Stack>
    </SectionCard>
  );
}
