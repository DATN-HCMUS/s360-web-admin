import { useState, useCallback, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  InputBase,
  Select,
  MenuItem,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Stack,
  CircularProgress,
  type SelectChangeEvent
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { Search, Tune, Add, AttachMoney, School, TrendingUp, CheckCircle, Warning } from '@mui/icons-material';

import type { HrScholarshipListItem as ScholarshipListItem, HrScholarshipStatus as ScholarshipStatus } from '../model/types';
import { useScholarships, useDeleteScholarship, useDuplicateScholarship, useStatsSummary } from 'features/hr/scholarships';
import { MetricCard, ScholarshipCard } from '../components';

// ==============================|| SCHOLARSHIPS PAGE ||============================== //

const Scholarships = () => {
  const theme = useTheme();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 400);

    return () => {
      clearTimeout(handler);
    };
  }, [searchQuery]);

  const [statusFilter, setStatusFilter] = useState<ScholarshipStatus | 'all'>('all');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [scholarshipToDelete, setScholarshipToDelete] = useState<ScholarshipListItem | null>(null);
  const [advancedFilterOpen, setAdvancedFilterOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [sortField, setSortField] = useState<'createdAt' | 'deadline' | 'amount'>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // API Calls
  const {
    data: scholarshipsData,
    isLoading,
    isError
  } = useScholarships({
    page,
    limit: 10,
    search: debouncedSearch,
    status: statusFilter,
    sort: sortField,
    order: sortOrder
  });
  const { data: statsData } = useStatsSummary();
  const deleteScholarship = useDeleteScholarship();
  const duplicateScholarship = useDuplicateScholarship();

  const scholarships = useMemo(() => scholarshipsData?.items || [], [scholarshipsData?.items]);
  const totalCount = scholarshipsData?.total || 0;

  // Handlers
  const handleCreateScholarship = useCallback(() => {
    navigate('/hr/scholarships/create');
  }, [navigate]);

  const handleViewApplications = useCallback(
    (id: string) => {
      navigate(`/hr/scholarships/${id}/applications`);
    },
    [navigate]
  );

  const handleViewDetails = useCallback(
    (id: string) => {
      navigate(`/hr/scholarships/${id}`);
    },
    [navigate]
  );

  const handleEdit = useCallback(
    (id: string) => {
      const matched = scholarships.find((item) => item.id === id);
      navigate(`/hr/scholarships/${id}/edit`, {
        state: matched ? { scholarshipPrefill: matched } : undefined
      });
    },
    [navigate, scholarships]
  );

  const handleDuplicate = useCallback(
    (id: string) => {
      duplicateScholarship.mutate(id);
    },
    [duplicateScholarship]
  );

  const handleDeleteClick = useCallback((scholarship: ScholarshipListItem) => {
    setScholarshipToDelete(scholarship);
    setDeleteDialogOpen(true);
  }, []);

  const handleDeleteConfirm = useCallback(() => {
    if (scholarshipToDelete) {
      deleteScholarship.mutate(scholarshipToDelete.id);
      setDeleteDialogOpen(false);
      setScholarshipToDelete(null);
    }
  }, [scholarshipToDelete, deleteScholarship]);

  const handleStatusFilterChange = (event: SelectChangeEvent<string>) => {
    setStatusFilter(event.target.value as ScholarshipStatus | 'all');
    setPage(1);
  };

  return (
    <Stack spacing={3}>
      {/* Header */}
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
        <Box>
          <Typography variant="h3" sx={{ mb: 1, fontWeight: 700 }}>
            Quản lý Học bổng
          </Typography>
          <Typography color="text.secondary">Tạo và quản lý các chương trình học bổng cho sinh viên</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={handleCreateScholarship} sx={{ whiteSpace: 'nowrap' }}>
          Tạo học bổng
        </Button>
      </Stack>

      {/* Error Alert */}
      {isError && (
        <Alert severity="error" icon={<Warning />}>
          Không thể tải dữ liệu học bổng. Vui lòng kiểm tra kết nối hoặc thử lại sau.
        </Alert>
      )}

      <Stack
        direction="row"
        spacing={2}
        sx={{
          width: '100%',
          '& > *': { flex: 1 } // Ép tất cả con trực tiếp phải chia đều width 25%
        }}
      >
        <MetricCard
          icon={<TrendingUp sx={{ fontSize: 32 }} />}
          label="Học bổng đang mở"
          value={statsData?.totalActive || 0}
          color={theme.palette.warning.main}
          bgColor={alpha(theme.palette.warning.main, 0.1)}
        />
        <MetricCard
          icon={<School sx={{ fontSize: 32 }} />}
          label="Tổng hồ sơ"
          value={statsData?.totalApplications || 0}
          color={theme.palette.info.main}
          bgColor={alpha(theme.palette.info.main, 0.1)}
        />
        <MetricCard
          icon={<CheckCircle sx={{ fontSize: 32 }} />}
          label="Đã trao"
          value={statsData?.totalAwarded || 0}
          color={theme.palette.success.main}
          bgColor={alpha(theme.palette.success.main, 0.1)}
        />
        <MetricCard
          icon={<AttachMoney sx={{ fontSize: 32 }} />}
          label="Tổng giá trị"
          value={`${((statsData?.totalValue || 0) / 1000000).toFixed(0)}M`}
          color={theme.palette.error.main}
          bgColor={alpha(theme.palette.error.main, 0.1)}
        />
      </Stack>

      {/* Search & Filter */}
      <Paper sx={{ p: 2, mb: 3, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ flex: 1, minWidth: 250 }}>
          <Search color="action" />
          <InputBase
            placeholder="Tìm kiếm học bổng..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            sx={{ flex: 1 }}
          />
        </Stack>
        <Select
          value={statusFilter}
          onChange={handleStatusFilterChange}
          MenuProps={{
            PaperProps: {
              sx: (theme) => ({
                ...(theme.palette.mode === 'dark'
                  ? {
                      bgcolor: alpha(theme.palette.background.paper, 0.92),
                      borderColor: alpha(theme.palette.common.white, 0.16)
                    }
                  : {
                      bgcolor: alpha(theme.palette.background.paper, 0.98),
                      borderColor: alpha(theme.palette.common.black, 0.08)
                    }),
                mt: 1,
                borderRadius: 2,
                backdropFilter: 'blur(14px) saturate(140%)',
                WebkitBackdropFilter: 'blur(14px) saturate(140%)',
                border: '1px solid',
                '& .MuiMenuItem-root': {
                  color: 'text.primary',
                  borderRadius: 1.5,
                  mx: 0.5,
                  my: 0.25
                },
                '& .MuiMenuItem-root:hover': {
                  bgcolor: theme.palette.mode === 'dark' ? alpha(theme.palette.primary.main, 0.18) : alpha(theme.palette.primary.main, 0.08)
                },
                '& .MuiMenuItem-root.Mui-selected': {
                  bgcolor: theme.palette.mode === 'dark' ? alpha(theme.palette.primary.main, 0.24) : alpha(theme.palette.primary.main, 0.14)
                },
                '& .MuiMenuItem-root.Mui-selected:hover': {
                  bgcolor: theme.palette.mode === 'dark' ? alpha(theme.palette.primary.main, 0.3) : alpha(theme.palette.primary.main, 0.18)
                }
              })
            }
          }}
          sx={(theme) => ({
            minWidth: 200,
            bgcolor: theme.palette.mode === 'dark' ? alpha(theme.palette.background.paper, 0.72) : 'background.paper',
            color: 'text.primary',
            '& .MuiSelect-icon': {
              color: 'text.secondary'
            },
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: 'divider'
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: theme.palette.text.secondary
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: 'primary.main'
            }
          })}
        >
          <MenuItem value="all">Tất cả trạng thái</MenuItem>
          <MenuItem value="draft">Nháp</MenuItem>
          <MenuItem value="pending">Chờ duyệt</MenuItem>
          <MenuItem value="active">Đang mở</MenuItem>
          <MenuItem value="expired">Hết hạn</MenuItem>
          <MenuItem value="closed">Đã đóng</MenuItem>
        </Select>
        <Button variant="outlined" startIcon={<Tune />} onClick={() => setAdvancedFilterOpen(true)}>
          Lọc nâng cao
        </Button>
      </Paper>

      {/* Scholarships List */}
      <Stack>
        {isLoading ? (
          <Stack direction="row" justifyContent="center" sx={{ py: 5 }}>
            <CircularProgress />
          </Stack>
        ) : scholarships.length > 0 ? (
          <>
            {scholarships.map((scholarship) => (
              <ScholarshipCard
                key={scholarship.id}
                scholarship={scholarship}
                onViewApplications={handleViewApplications}
                onViewDetails={handleViewDetails}
                onEdit={handleEdit}
                onDuplicate={handleDuplicate}
                onDelete={handleDeleteClick}
              />
            ))}
            {/* Pagination */}
            <Stack direction="row" justifyContent="center" gap={1} sx={{ mt: 3 }} flexWrap="wrap">
              <Button disabled={page === 1} onClick={() => setPage(page - 1)} variant="outlined">
                Trước
              </Button>
              <Stack direction="row" alignItems="center" spacing={0.5}>
                <Typography variant="body2">
                  Trang {page} / {Math.ceil(totalCount / 10)}
                </Typography>
              </Stack>
              <Button disabled={page >= Math.ceil(totalCount / 10)} onClick={() => setPage(page + 1)} variant="outlined">
                Sau
              </Button>
            </Stack>
          </>
        ) : (
          <Alert severity="info">Không có học bổng nào phù hợp với tiêu chỉ tìm kiếm</Alert>
        )}
      </Stack>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Xác nhận xóa</DialogTitle>
        <DialogContent>
          <Typography sx={{ mt: 2 }}>
            Bạn có chắc chắn muốn xóa học bổng "<strong>{scholarshipToDelete?.title}</strong>"? Hành động này không thể hoàn tác.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDeleteDialogOpen(false)}>Hủy</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained" loading={deleteScholarship.isPending}>
            Xóa
          </Button>
        </DialogActions>
      </Dialog>

      {/* Advanced Filter Dialog */}
      <Dialog open={advancedFilterOpen} onClose={() => setAdvancedFilterOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Lọc nâng cao</DialogTitle>
        <DialogContent>
          <Stack sx={{ pt: 2 }} spacing={2}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              Trạng thái
            </Typography>
            <Select value={statusFilter} onChange={handleStatusFilterChange} fullWidth>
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
            <Select
              value={sortField}
              onChange={(e) => {
                setSortField(e.target.value as 'createdAt' | 'deadline' | 'amount');
                setPage(1);
              }}
              fullWidth
            >
              <MenuItem value="createdAt">Ngày tạo</MenuItem>
              <MenuItem value="deadline">Hạn chót</MenuItem>
              <MenuItem value="amount">Số tiền</MenuItem>
            </Select>

            <Typography variant="subtitle2" sx={{ fontWeight: 600, mt: 2 }}>
              Thứ tự
            </Typography>
            <Select
              value={sortOrder}
              onChange={(e) => {
                setSortOrder(e.target.value as 'asc' | 'desc');
                setPage(1);
              }}
              fullWidth
            >
              <MenuItem value="desc">Mới nhất trước</MenuItem>
              <MenuItem value="asc">Cũ nhất trước</MenuItem>
            </Select>

            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              Áp dụng bộ lọc nâng cao để tìm kiếm học bổng phù hợp
            </Typography>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setAdvancedFilterOpen(false)}>Đóng</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};

export default Scholarships;
