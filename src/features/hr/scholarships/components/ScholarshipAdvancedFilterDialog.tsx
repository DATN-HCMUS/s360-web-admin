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
            Trạng thái
          </Typography>
          <Select value={statusFilter} onChange={onStatusFilterChange} fullWidth>
            <MenuItem value="all">Tất cả trạng thái</MenuItem>
            <MenuItem value="draft">Nháp</MenuItem>
            <MenuItem value="pending">Chờ duyệt</MenuItem>
            <MenuItem value="active">Đang mở</MenuItem>
            <MenuItem value="expired">Hết hạn</MenuItem>
            <MenuItem value="closed">Đã đóng</MenuItem>
          </Select>

          <Typography variant="subtitle2" sx={{ fontWeight: 600, mt: 2 }}>
            Sắp xếp theo
          </Typography>
          <Select value={sortField} onChange={(e) => onSortFieldChange(e.target.value as 'createdAt' | 'deadline' | 'amount')} fullWidth>
            <MenuItem value="createdAt">Ngày tạo</MenuItem>
            <MenuItem value="deadline">Hạn chót</MenuItem>
            <MenuItem value="amount">Số tiền</MenuItem>
          </Select>

          <Typography variant="subtitle2" sx={{ fontWeight: 600, mt: 2 }}>
            Thứ tự
          </Typography>
          <Select value={sortOrder} onChange={(e) => onSortOrderChange(e.target.value as 'asc' | 'desc')} fullWidth>
            <MenuItem value="desc">Mới nhất trước</MenuItem>
            <MenuItem value="asc">Cũ nhất trước</MenuItem>
          </Select>

          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            Áp dụng bộ lọc nâng cao để tìm kiếm học bổng phù hợp
          </Typography>
        </Stack>
      </DialogContent>
      <Divider />
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>Đóng</Button>
      </DialogActions>
    </Dialog>
  );
};

export default ScholarshipAdvancedFilterDialog;
