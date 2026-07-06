import {
  Button,
  Card,
  Chip,
  IconButton,
  InputAdornment,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import { formatDateTimeSafe } from 'shared/formatters/dateTime';
import { getFunctionSkillTypeLabel } from 'shared/status/masterDataStatus';
import { DataEmptyState, DataErrorState, DataLoadingState } from 'shared/ui/components/DataStates';
import FilterBar from 'shared/ui/components/FilterBar';
import MappingOverviewCard from '../MappingOverviewCard';
import type { useFunctionSkillMappingTab } from '../../hooks/useFunctionSkillMappingTab';
import type { AdminMasterDataItem, FunctionSkillType } from '../../index';
import { useTranslation } from 'react-i18next';

const UI_RADIUS = { panel: 4 } as const;
const FUNCTION_SKILL_TYPE_OPTIONS: FunctionSkillType[] = ['core', 'support'];

type FSTabProps = ReturnType<typeof useFunctionSkillMappingTab> & {
  functionOptions: AdminMasterDataItem[];
  skillOptions: AdminMasterDataItem[];
};

export default function FunctionSkillMappingTab({ functionOptions, skillOptions, ...c }: FSTabProps) {
  const { t } = useTranslation();
  return (
    <Stack spacing={2.5}>
      <MappingOverviewCard
        title={t('admin.masterData.functionSkill.title')}
        description={t('admin.masterData.functionSkill.desc', 'Phân loại kỹ năng cốt lõi/hỗ trợ cho từng vị trí công việc.')}
        action={
          <Button variant="contained" startIcon={<AddIcon />} onClick={c.openAddDialog}>
            {t('admin.masterData.addLink', 'Thêm liên kết')}
          </Button>
        }
        summaryItems={[
          { label: t('admin.masterData.totalLinks', 'Tổng liên kết'), value: c.summary.totalMappings, helper: t('admin.masterData.fsLinksHelper', 'Liên kết vị trí với kỹ năng') },
          { label: t('admin.masterData.coreSkillsCount', 'Kỹ năng cốt lõi'), value: c.summary.coreCount, helper: t('admin.masterData.coreSkillsHelper', 'Kỹ năng bắt buộc theo vị trí') },
          { label: t('admin.masterData.supportSkillsCount', 'Kỹ năng hỗ trợ'), value: c.summary.supportCount, helper: t('admin.masterData.supportSkillsHelper', 'Nhóm kỹ năng bổ trợ') },
          { label: t('admin.masterData.linkedSkills', 'Kỹ năng đã liên kết'), value: c.summary.linkedSkills, helper: t('admin.masterData.linkedSkillsHelper', 'Trên tổng {{count}} kỹ năng đang hoạt động', { count: skillOptions.length }) }
        ]}
        coverageItems={[
          { label: t('admin.masterData.functionCoverage', 'Độ phủ vị trí'), value: c.summary.functionCoverage },
          { label: t('admin.masterData.skillCoverage', 'Độ phủ kỹ năng'), value: c.summary.skillCoverage }
        ]}
      />

      <Card variant="outlined" sx={{ borderRadius: UI_RADIUS.panel }}>
        <FilterBar
          sx={{
            border: 'none',
            borderRadius: 0,
            p: 2,
            gap: 1.5,
            borderBottom: '1px solid',
            borderColor: 'divider',
            alignItems: { lg: 'center' }
          }}
        >
          <TextField
            placeholder={t('admin.masterData.functionSkill.searchPlaceholder')}
            value={c.search}
            onChange={(e) => c.setSearch(e.target.value)}
            size="small"
            sx={{ flex: 1 }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                  </InputAdornment>
                )
              }
            }}
          />
          <TextField
            select
            label={t('fields.jobFunction')}
            value={c.functionFilter}
            onChange={(e) => c.setFunctionFilter(e.target.value)}
            size="small"
            sx={{ minWidth: 200 }}
          >
            <MenuItem value="">{t('admin.masterData.allRoles', 'Tất cả vị trí')}</MenuItem>
            {functionOptions.map((item) => (
              <MenuItem key={item.id} value={item.id}>
                {item.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label={t('admin.skills.title')}
            value={c.skillFilter}
            onChange={(e) => c.setSkillFilter(e.target.value)}
            size="small"
            sx={{ minWidth: 200 }}
          >
            <MenuItem value="">{t('admin.masterData.allSkills', 'Tất cả kỹ năng')}</MenuItem>
            {skillOptions.map((item) => (
              <MenuItem key={item.id} value={item.id}>
                {item.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label={t('fields.type')}
            value={c.typeFilter}
            onChange={(e) => c.setTypeFilter(e.target.value as FunctionSkillType | '')}
            size="small"
            sx={{ minWidth: 140 }}
          >
            <MenuItem value="">{t('admin.masterData.allTypes', 'Tất cả loại')}</MenuItem>
            {FUNCTION_SKILL_TYPE_OPTIONS.map((type) => (
              <MenuItem key={type} value={type}>
                {getFunctionSkillTypeLabel(type, t)}
              </MenuItem>
            ))}
          </TextField>
          {(c.search || c.functionFilter || c.skillFilter || c.typeFilter) && (
            <Button size="small" variant="text" startIcon={<ClearIcon fontSize="small" />} onClick={c.clearFilters}>
              {t('common.clearFilters', 'Xóa lọc')}
            </Button>
          )}
          <Chip label={t('admin.masterData.linksCount', '{{count}} liên kết', { count: c.items.length })} color="primary" variant="outlined" size="small" />
        </FilterBar>

        {c.isLoading && <DataLoadingState message={t('admin.masterData.functionSkill.loading')} />}
        {c.isError && <DataErrorState message={t('admin.masterData.functionSkill.loadError')} />}
        {!c.isLoading && c.items.length === 0 && <DataEmptyState message={t('admin.masterData.functionSkill.noLinks')} />}
        {!c.isLoading && c.items.length > 0 && (
          <>
            <TableContainer>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell sortDirection={c.sortBy === 'jobFunction' ? c.sortOrder : false}>
                      <TableSortLabel
                        active={c.sortBy === 'jobFunction'}
                        direction={c.sortBy === 'jobFunction' ? c.sortOrder : 'asc'}
                        onClick={() => c.handleSort('jobFunction')}
                      >
                        {t('fields.jobFunction', 'Vị trí công việc')}
                      </TableSortLabel>
                    </TableCell>
                    <TableCell sortDirection={c.sortBy === 'skill' ? c.sortOrder : false}>
                      <TableSortLabel
                        active={c.sortBy === 'skill'}
                        direction={c.sortBy === 'skill' ? c.sortOrder : 'asc'}
                        onClick={() => c.handleSort('skill')}
                      >
                        {t('admin.skills.title', 'Kỹ năng')}
                      </TableSortLabel>
                    </TableCell>
                    <TableCell sortDirection={c.sortBy === 'type' ? c.sortOrder : false}>
                      <TableSortLabel
                        active={c.sortBy === 'type'}
                        direction={c.sortBy === 'type' ? c.sortOrder : 'asc'}
                        onClick={() => c.handleSort('type')}
                      >
                        {t('fields.type', 'Loại')}
                      </TableSortLabel>
                    </TableCell>
                    <TableCell sortDirection={c.sortBy === 'createdAt' ? c.sortOrder : false}>
                      <TableSortLabel
                        active={c.sortBy === 'createdAt'}
                        direction={c.sortBy === 'createdAt' ? c.sortOrder : 'asc'}
                        onClick={() => c.handleSort('createdAt')}
                      >
                        {t('fields.createdAt', 'Ngày tạo')}
                      </TableSortLabel>
                    </TableCell>
                    <TableCell align="right">{t('admin.masterData.colActions', 'Thao tác')}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {c.pagedItems.map((item) => {
                    const currentType = c.typeDrafts[item.id] ?? item.type;
                    return (
                      <TableRow key={item.id} hover>
                        <TableCell>
                          <Typography variant="body2" fontWeight={600}>
                            {item.jobFunction?.name ?? item.functionId}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {item.jobFunction?.code ?? ''}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{item.skill?.name ?? item.skillId}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {item.skill?.code ?? ''}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <TextField
                            select
                            size="small"
                            value={currentType}
                            onChange={(e) => c.setTypeDraft(item.id, e.target.value as FunctionSkillType)}
                            sx={{ minWidth: 130 }}
                          >
                            {FUNCTION_SKILL_TYPE_OPTIONS.map((type) => (
                              <MenuItem key={type} value={type}>
                                {getFunctionSkillTypeLabel(type, t)}
                              </MenuItem>
                            ))}
                          </TextField>
                        </TableCell>
                        <TableCell>
                          <Typography variant="caption" color="text.secondary">
                            {formatDateTimeSafe(item.createdAt)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                            <Tooltip title={currentType === item.type ? t('admin.masterData.typeUnchanged', 'Loại chưa thay đổi') : t('admin.masterData.saveTypeChange', 'Lưu thay đổi loại')}>
                              <span>
                                <IconButton
                                  size="small"
                                  color="primary"
                                  onClick={() => c.handleUpdateType(item)}
                                  disabled={c.updateMutation.isPending || currentType === item.type}
                                >
                                  <EditOutlinedIcon fontSize="small" />
                                </IconButton>
                              </span>
                            </Tooltip>
                            <Tooltip title={t('admin.masterData.functionSkill.tooltipDelete')}>
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => c.setDeleteTarget(item)}
                                disabled={c.deleteMutation.isPending}
                              >
                                <DeleteOutlineIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              component="div"
              count={c.sortedItems.length}
              page={c.page}
              rowsPerPage={c.rowsPerPage}
              onPageChange={(_, nextPage) => c.setPage(nextPage)}
              onRowsPerPageChange={(e) => {
                c.setRowsPerPage(Number(e.target.value));
                c.setPage(0);
              }}
              rowsPerPageOptions={[5, 10, 25, 50]}
            />
          </>
        )}
      </Card>
    </Stack>
  );
}
