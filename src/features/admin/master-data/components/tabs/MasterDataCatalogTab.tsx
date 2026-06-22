/* eslint-disable no-unused-vars, @typescript-eslint/no-unused-vars */
import {
  Box,
  Card,
  Chip,
  IconButton,
  InputAdornment,
  LinearProgress,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import { formatDateTimeSafe } from 'shared/formatters/dateTime';
import { getMasterDataStatusColor, getMasterDataStatusLabel } from 'shared/status/masterDataStatus';
import { DataEmptyState, DataErrorState, DataLoadingState } from 'shared/ui/components/DataStates';
import FilterBar from 'shared/ui/components/FilterBar';
import SummaryMetricCard from '../SummaryMetricCard';
import { STATUS_OPTIONS } from '../../hooks/useMasterDataCatalog';
import type { useMasterDataCatalog } from '../../hooks/useMasterDataCatalog';
import type { AdminMasterDataItem, MasterDataStatus } from '../../index';
import { useTranslation } from 'react-i18next';

const UI_RADIUS = { panel: 4, control: 2, pill: 999 } as const;

type CatalogProps = ReturnType<typeof useMasterDataCatalog> & {
  resourceMeta: { singular: string; plural: string; supportsDescription: boolean };
};

export default function MasterDataCatalogTab({ resourceMeta, ...c }: CatalogProps) {
  const { t } = useTranslation();
  return (
    <>
      {/* Stats Row */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
          gap: 1.5
        }}
      >
        <SummaryMetricCard
          label={t('fields.totalRecords')}
          value={c.summary.total}
          helper={`Toàn bộ ${resourceMeta.plural.toLowerCase()}`}
        />
        <SummaryMetricCard label={t('job.active')} value={c.summary.active} helper="Đang được sử dụng" />
        <SummaryMetricCard label={t('fields.inactive')} value={c.summary.inactive} helper="Ẩn khỏi gán dữ liệu" />
        <SummaryMetricCard label={t('fields.deprecated')} value={c.summary.deprecated} helper="Được lên lịch thay thế" />
      </Box>

      {/* Active coverage bar */}
      <Card variant="outlined" sx={{ px: 2.5, py: 2, borderRadius: UI_RADIUS.panel }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
          <Typography variant="body2" color="text.secondary">
            Tỷ lệ hoạt động
          </Typography>
          <Typography variant="body2" fontWeight={700}>
            {c.summary.activeRate}%
          </Typography>
        </Stack>
        <LinearProgress variant="determinate" value={c.summary.activeRate} sx={{ borderRadius: UI_RADIUS.pill }} />
      </Card>

      {/* Table Card */}
      <Card variant="outlined" sx={{ borderRadius: UI_RADIUS.panel }}>
        <FilterBar
          sx={{
            border: 'none',
            borderRadius: 0,
            p: 2,
            gap: 1.5,
            borderBottom: '1px solid',
            borderColor: 'divider',
            alignItems: { md: 'center' }
          }}
        >
          <TextField
            placeholder={t('admin.masterData.catalog.searchPlaceholder')}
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
                ),
                endAdornment: c.search ? (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => c.setSearch('')}>
                      <ClearIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ) : null
              }
            }}
          />
          <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
            <Chip
              label={t('job.all')}
              clickable
              size="small"
              variant={c.statusFilter === '' ? 'filled' : 'outlined'}
              color={c.statusFilter === '' ? 'primary' : 'default'}
              onClick={() => c.setStatusFilter('')}
            />
            {STATUS_OPTIONS.map((s) => (
              <Chip
                key={s}
                label={getMasterDataStatusLabel(s)}
                clickable
                size="small"
                variant={c.statusFilter === s ? 'filled' : 'outlined'}
                color={c.statusFilter === s ? getMasterDataStatusColor(s) : 'default'}
                onClick={() => c.setStatusFilter(s)}
              />
            ))}
          </Stack>
          <Chip label={`${c.items.length} bản ghi`} color="primary" variant="outlined" size="small" />
        </FilterBar>

        {c.isLoading && <DataLoadingState message={`Đang tải ${resourceMeta.plural.toLowerCase()}...`} />}
        {c.isError && <DataErrorState message={`Không thể tải ${resourceMeta.plural.toLowerCase()}.`} />}
        {!c.isLoading && c.items.length === 0 && (
          <DataEmptyState message={`Không tìm thấy ${resourceMeta.plural.toLowerCase()} theo bộ lọc hiện tại.`} />
        )}
        {!c.isLoading && c.items.length > 0 && (
          <TableContainer>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Mã</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Tên</TableCell>
                  {resourceMeta.supportsDescription && <TableCell sx={{ fontWeight: 700 }}>Mô tả</TableCell>}
                  <TableCell sx={{ fontWeight: 700 }}>Trạng thái</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Cập nhật</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>
                    Thao tác
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {c.items.map((item: AdminMasterDataItem) => (
                  <TableRow key={item.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600} sx={{ fontFamily: 'monospace' }}>
                        {item.code}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{item.name}</Typography>
                    </TableCell>
                    {resourceMeta.supportsDescription && (
                      <TableCell sx={{ maxWidth: 280 }}>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 280 }}
                        >
                          {item.description || ''}
                        </Typography>
                      </TableCell>
                    )}
                    <TableCell>
                      <Chip
                        size="small"
                        label={getMasterDataStatusLabel(item.status as MasterDataStatus)}
                        color={getMasterDataStatusColor(item.status as MasterDataStatus)}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" color="text.secondary">
                        {formatDateTimeSafe(item.updatedAt)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                        <Tooltip title={t('job.edit')}>
                          <IconButton size="small" onClick={() => c.openEdit(item)}>
                            <EditOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title={item.status === 'inactive' ? 'Đã ngừng hoạt động' : 'Ngừng hoạt động'}>
                          <span>
                            <IconButton
                              size="small"
                              color="warning"
                              onClick={() => c.requestDeactivate(item)}
                              disabled={c.deactivateMutation.isPending || item.status === 'inactive'}
                            >
                              <BlockOutlinedIcon fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>
    </>
  );
}
