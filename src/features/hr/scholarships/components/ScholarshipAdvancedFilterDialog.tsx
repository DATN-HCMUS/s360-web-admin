import { Button, Dialog, DialogActions, DialogContent, Divider, MenuItem, Select, Stack, Typography } from '@mui/material';
import type { SelectChangeEvent } from '@mui/material';
import DialogHeader from 'shared/ui/components/DialogHeader';
import type { HrScholarshipStatus } from '../model/types';
import { useTranslation } from 'react-i18next';

interface ScholarshipAdvancedFilterDialogProps {
  open: boolean;
  onClose: () => void;
  statusFilter: HrScholarshipStatus | 'all';
  onStatusFilterChange: (event: SelectChangeEvent<string>) => void;
  sortField: 'createdAt' | 'deadline' | 'amount';
  onSortFieldChange: (value: 'createdAt' | 'deadline' | 'amount') => void;
  sortOrder: 'asc' | 'desc';
  onSortOrderChange: (value: 'asc' | 'desc') => void;
}

const ScholarshipAdvancedFilterDialog = ({
  open,
  onClose,
  statusFilter,
  onStatusFilterChange,
  sortField,
  onSortFieldChange,
  sortOrder,
  onSortOrderChange
}: ScholarshipAdvancedFilterDialogProps) => {
  const { t } = useTranslation();
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogHeader title={t('scholarships.advancedFilter')} onClose={onClose} />
      <DialogContent sx={{ pt: 2.5 }}>
        <Stack sx={{ pt: 2 }} spacing={2}>
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            {t('common.status', 'Trạng thái')}
          </Typography>
          <Select value={statusFilter} onChange={onStatusFilterChange} fullWidth>
            <MenuItem value="all">{t('scholarships.status.all', 'Tất cả trạng thái')}</MenuItem>
            <MenuItem value="draft">{t('scholarships.status.draft', 'Nháp')}</MenuItem>
            <MenuItem value="pending">{t('scholarships.status.pending', 'Chờ duyệt')}</MenuItem>
            <MenuItem value="active">{t('scholarships.status.active', 'Đang mở')}</MenuItem>
            <MenuItem value="expired">{t('scholarships.status.expired', 'Hết hạn')}</MenuItem>
            <MenuItem value="closed">{t('scholarships.status.closed', 'Đã đóng')}</MenuItem>
          </Select>

          <Typography variant="subtitle2" sx={{ fontWeight: 600, mt: 2 }}>
            {t('scholarships.filter.sortBy', 'Sắp xếp theo')}
          </Typography>
          <Select value={sortField} onChange={(e) => onSortFieldChange(e.target.value as 'createdAt' | 'deadline' | 'amount')} fullWidth>
            <MenuItem value="createdAt">{t('scholarships.filter.createdAt', 'Ngày tạo')}</MenuItem>
            <MenuItem value="deadline">{t('scholarships.filter.deadline', 'Hạn chót')}</MenuItem>
            <MenuItem value="amount">{t('scholarships.filter.amount', 'Số tiền')}</MenuItem>
          </Select>

          <Typography variant="subtitle2" sx={{ fontWeight: 600, mt: 2 }}>
            {t('scholarships.filter.order', 'Thứ tự')}
          </Typography>
          <Select value={sortOrder} onChange={(e) => onSortOrderChange(e.target.value as 'asc' | 'desc')} fullWidth>
            <MenuItem value="desc">{t('scholarships.filter.newestFirst', 'Mới nhất trước')}</MenuItem>
            <MenuItem value="asc">{t('scholarships.filter.oldestFirst', 'Cũ nhất trước')}</MenuItem>
          </Select>

          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            {t('scholarships.filter.helperText', 'Áp dụng bộ lọc nâng cao để tìm kiếm học bổng phù hợp')}
          </Typography>
        </Stack>
      </DialogContent>
      <Divider />
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>{t('common.close', 'Đóng')}</Button>
      </DialogActions>
    </Dialog>
  );
};

export default ScholarshipAdvancedFilterDialog;
