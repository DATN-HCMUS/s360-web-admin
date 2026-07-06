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
          <InputLabel>{t('audit.actionType')}</InputLabel>
          <Select label={t('audit.actionType')} value={filterAction} onChange={(e) => setFilterAction(e.target.value)}>
            <MenuItem value="">{t('audit.all')}</MenuItem>
            {ACTION_OPTIONS.map((action) => (
              <MenuItem key={action} value={action}>
                {t(`audit.actions.${action}`, ACTION_LABEL_MAP[action] ?? action)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 160 }}>
          <InputLabel>{t('audit.object')}</InputLabel>
          <Select label={t('audit.object')} value={filterResourceType} onChange={(e) => setFilterResourceType(e.target.value)}>
            <MenuItem value="">{t('audit.all')}</MenuItem>
            {RESOURCE_TYPE_OPTIONS.map((rt) => (
              <MenuItem key={rt} value={rt}>
                {rt}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <TextField
          size="small"
          label={t('audit.fromDate')}
          type="date"
          value={filterFrom}
          onChange={(e) => setFilterFrom(e.target.value)}
          slotProps={{ inputLabel: { shrink: true } }}
          sx={{ width: 160 }}
        />

        <TextField
          size="small"
          label={t('audit.toDate')}
          type="date"
          value={filterTo}
          onChange={(e) => setFilterTo(e.target.value)}
          slotProps={{ inputLabel: { shrink: true } }}
          sx={{ width: 160 }}
        />

        <Stack direction="row" spacing={1}>
          {hasActiveFilters && (
            <Button size="small" variant="outlined" color="inherit" startIcon={<FilterAlt />} onClick={handleResetFilters}>
              {t('audit.resetFilter')}
            </Button>
          )}
          <Button size="small" variant="outlined" startIcon={<Refresh />} onClick={() => refetch()}>
            {t('audit.refresh')}
          </Button>
        </Stack>
      </Stack>
    </SectionCard>
  );
}
