import { Button, FormControl, InputLabel, MenuItem, Select, Stack, TextField } from '@mui/material';
import { FilterAlt, Refresh } from '@mui/icons-material';
import SectionCard from 'shared/ui/components/SectionCard';
import { ACTION_LABEL_MAP, ACTION_OPTIONS, ACTOR_ROLE_OPTIONS, RESOURCE_TYPE_OPTIONS } from '../constants/auditLogUi';
import { useTranslation } from 'react-i18next';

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
}: AuditLogFiltersProps) => {
  const { t } = useTranslation();
  return (
    <SectionCard sx={{ mb: 2 }}>
      <Stack spacing={2}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} flexWrap="wrap" alignItems="flex-end">
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>{t('audit.actionType')}</InputLabel>
            <Select label={t('audit.actionType')} value={filterAction} onChange={(e) => onFilterActionChange(e.target.value)}>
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
            <Select label={t('audit.object')} value={filterResourceType} onChange={(e) => onFilterResourceTypeChange(e.target.value)}>
              <MenuItem value="">{t('audit.all')}</MenuItem>
              {RESOURCE_TYPE_OPTIONS.map((rt) => (
                <MenuItem key={rt} value={rt}>
                  {rt}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>{t('audit.role')}</InputLabel>
            <Select label={t('audit.role')} value={filterActorRole} onChange={(e) => onFilterActorRoleChange(e.target.value)}>
              <MenuItem value="">{t('audit.all')}</MenuItem>
              {ACTOR_ROLE_OPTIONS.map((r) => (
                <MenuItem key={r.value} value={r.value}>
                  {t(`audit.roles.${r.value}`, r.label)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} flexWrap="wrap" alignItems="flex-end">
          <TextField
            size="small"
            label={t('audit.actorAccountId')}
            value={filterActorAccountId}
            onChange={(e) => onFilterActorAccountIdChange(e.target.value)}
            sx={{ width: 260 }}
            placeholder={t('audit.searchAccountId')}
          />

          <TextField
            size="small"
            label={t('audit.fromDate')}
            type="date"
            value={filterFrom}
            onChange={(e) => onFilterFromChange(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
            sx={{ width: 160 }}
          />

          <TextField
            size="small"
            label={t('audit.toDate')}
            type="date"
            value={filterTo}
            onChange={(e) => onFilterToChange(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
            sx={{ width: 160 }}
          />

          <Stack direction="row" spacing={1}>
            {hasActiveFilters && (
              <Button size="small" variant="outlined" color="inherit" startIcon={<FilterAlt />} onClick={onReset}>
                {t('audit.resetFilter')}
              </Button>
            )}
            <Button size="small" variant="outlined" startIcon={<Refresh />} onClick={onRefresh}>
              {t('audit.refresh')}
            </Button>
          </Stack>
        </Stack>
      </Stack>
    </SectionCard>
  );
};

export default AuditLogFilters;
