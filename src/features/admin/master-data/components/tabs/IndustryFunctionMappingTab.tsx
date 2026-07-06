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
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import { formatDateTimeSafe } from 'shared/formatters/dateTime';
import { DataEmptyState, DataErrorState, DataLoadingState } from 'shared/ui/components/DataStates';
import FilterBar from 'shared/ui/components/FilterBar';
import MappingOverviewCard from '../MappingOverviewCard';
import type { useIndustryFunctionMappingTab } from '../../hooks/useIndustryFunctionMappingTab';
import type { AdminMasterDataItem } from '../../index';
import { useTranslation } from 'react-i18next';

const UI_RADIUS = { panel: 4, control: 2 } as const;

type IFTabProps = ReturnType<typeof useIndustryFunctionMappingTab> & {
  industryOptions: AdminMasterDataItem[];
  functionOptions: AdminMasterDataItem[];
};

export default function IndustryFunctionMappingTab({ industryOptions, functionOptions, ...c }: IFTabProps) {
  const { t } = useTranslation();
  return (
    <Stack spacing={2.5}>
      <MappingOverviewCard
        title={t('admin.masterData.industryFunction.title')}
        description={t('admin.masterData.industryFunction.desc', 'Theo dõi độ phủ phân loại và quản lý liên kết ngành nghề với vị trí công việc.')}
        action={
          <Button variant="contained" startIcon={<AddIcon />} onClick={c.openAddDialog}>
            {t('admin.masterData.addLink', 'Thêm liên kết')}
          </Button>
        }
        summaryItems={[
          { label: t('admin.masterData.totalLinks', 'Tổng liên kết'), value: c.summary.totalMappings, helper: t('admin.masterData.ifLinksHelper', 'Liên kết ngành nghề với vị trí') },
          {
            label: t('admin.masterData.linkedIndustries', 'Ngành nghề đã liên kết'),
            value: c.summary.linkedIndustries,
            helper: t('admin.masterData.linkedIndustriesHelper', 'Trên tổng {{count}} ngành nghề đang hoạt động', { count: industryOptions.length })
          },
          {
            label: t('admin.masterData.linkedFunctions', 'Vị trí đã liên kết'),
            value: c.summary.linkedFunctions,
            helper: t('admin.masterData.linkedFunctionsHelper', 'Trên tổng {{count}} vị trí đang hoạt động', { count: functionOptions.length })
          },
          { label: t('admin.masterData.coverage', 'Độ phủ'), value: `${c.summary.industryCoverage}%`, helper: t('admin.masterData.industryCoverageHelper', 'Độ phủ theo phía ngành nghề') }
        ]}
        coverageItems={[
          { label: t('admin.masterData.industryCoverage', 'Độ phủ ngành nghề'), value: c.summary.industryCoverage },
          { label: t('admin.masterData.functionCoverage', 'Độ phủ vị trí'), value: c.summary.functionCoverage }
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
            placeholder={t('admin.masterData.industryFunction.searchPlaceholder')}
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
            label={t('fields.industry')}
            value={c.industryFilter}
            onChange={(e) => c.setIndustryFilter(e.target.value)}
            size="small"
            sx={{ minWidth: 200 }}
          >
            <MenuItem value="">{t('admin.masterData.allIndustries', 'Tất cả ngành nghề')}</MenuItem>
            {industryOptions.map((item) => (
              <MenuItem key={item.id} value={item.id}>
                {item.name}
              </MenuItem>
            ))}
          </TextField>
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
          {(c.search || c.industryFilter || c.functionFilter) && (
            <Button size="small" variant="text" startIcon={<ClearIcon fontSize="small" />} onClick={c.clearFilters}>
              {t('common.clearFilters', 'Xóa lọc')}
            </Button>
          )}
          <Chip label={t('admin.masterData.linksCount', '{{count}} liên kết', { count: c.items.length })} color="primary" variant="outlined" size="small" />
        </FilterBar>

        {c.isLoading && <DataLoadingState message={t('admin.masterData.industryFunction.loading')} />}
        {c.isError && <DataErrorState message={t('admin.masterData.industryFunction.loadError')} />}
        {!c.isLoading && c.items.length === 0 && <DataEmptyState message={t('admin.masterData.industryFunction.noLinks')} />}
        {!c.isLoading && c.items.length > 0 && (
          <>
            <TableContainer>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell sortDirection={c.sortBy === 'industry' ? c.sortOrder : false}>
                      <TableSortLabel
                        active={c.sortBy === 'industry'}
                        direction={c.sortBy === 'industry' ? c.sortOrder : 'asc'}
                        onClick={() => c.handleSort('industry')}
                      >
                        {t('fields.industry', 'Ngành nghề')}
                      </TableSortLabel>
                    </TableCell>
                    <TableCell sortDirection={c.sortBy === 'jobFunction' ? c.sortOrder : false}>
                      <TableSortLabel
                        active={c.sortBy === 'jobFunction'}
                        direction={c.sortBy === 'jobFunction' ? c.sortOrder : 'asc'}
                        onClick={() => c.handleSort('jobFunction')}
                      >
                        {t('fields.jobFunction', 'Vị trí công việc')}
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
                  {c.pagedItems.map((item) => (
                    <TableRow key={item.id} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {item.industry?.name ?? item.industryId}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {item.industry?.code ?? ''}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{item.jobFunction?.name ?? item.functionId}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {item.jobFunction?.code ?? ''}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption" color="text.secondary">
                          {formatDateTimeSafe(item.createdAt)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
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
                      </TableCell>
                    </TableRow>
                  ))}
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
