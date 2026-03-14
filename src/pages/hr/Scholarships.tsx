import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  InputBase,
  Select,
  MenuItem,
  Button,
  Card,
  CardContent,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Stack,
  Chip,
  Divider,
  CircularProgress,
  type SelectChangeEvent
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  Search,
  Tune,
  Add,
  Edit,
  Delete,
  ContentCopy,
  School,
  TrendingUp,
  CheckCircle,
  PendingActions,
  AssignmentTurnedIn,
  AttachMoney,
  Visibility,
  Warning
} from '@mui/icons-material';

import type { ScholarshipListItem, ScholarshipStatus } from 'types';
import { useScholarships, useDeleteScholarship, useDuplicateScholarship, useStatsSummary } from 'services/scholarshipService';

// ==============================|| SCHOLARSHIP METRICS CARD ||============================== //

interface MetricCardProps {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  color: string;
  bgColor: string;
}

const MetricCard = ({ icon, label, value, color, bgColor }: MetricCardProps) => (
  <Card sx={{ height: '100%' }}>
    <CardContent>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: bgColor,
            color: color
          }}
        >
          {icon}
        </Box>
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
            {label}
          </Typography>
          <Typography variant="h6">{value}</Typography>
        </Box>
      </Box>
    </CardContent>
  </Card>
);

// ==============================|| SCHOLARSHIP CARD ||============================== //

interface ScholarshipCardProps {
  scholarship: ScholarshipListItem;
  onView: (id: string) => void;
  onEdit: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
}

const ScholarshipCard = ({ scholarship, onView, onEdit, onDuplicate, onDelete }: ScholarshipCardProps) => {
  const theme = useTheme();

  const getStatusColor = (status: ScholarshipStatus) => {
    const colors: Record<ScholarshipStatus, string> = {
      draft: 'default',
      pending: 'warning',
      active: 'success',
      expired: 'error',
      closed: 'default'
    };
    return colors[status] as any;
  };

  const getStatusLabel = (status: ScholarshipStatus) => {
    const labels: Record<ScholarshipStatus, string> = {
      draft: 'Nháp',
      pending: 'Chờ duyệt',
      active: 'Đang mở',
      expired: 'Hết hạn',
      closed: 'Đã đóng'
    };
    return labels[status];
  };

  return (
    <Card
      sx={{
        mb: 2,
        transition: 'all 0.3s ease',
        border: `1px solid ${theme.palette.divider}`,
        '&:hover': {
          borderColor: theme.palette.primary.main,
          boxShadow: theme.shadows[4]
        }
      }}
    >
      <CardContent>
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" sx={{ mb: 0.5, fontWeight: 600 }}>
              {scholarship.title}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              {scholarship.company}
            </Typography>
          </Box>
        </Box>

        {/* Description */}
        {scholarship.description && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
              {scholarship.description}
            </Typography>
          </Box>
        )}

        {/* Key Info Row */}
        <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <AttachMoney sx={{ fontSize: '1.2rem', color: 'success.main' }} />
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {(scholarship.amount / 1000000).toFixed(0)}M VND
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <PendingActions sx={{ fontSize: '1.2rem', color: 'info.main' }} />
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              Hạn: {new Date(scholarship.deadline).toLocaleDateString('vi-VN')}
            </Typography>
          </Box>
          {scholarship.minGPA && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <School sx={{ fontSize: '1.2rem', color: 'primary.main' }} />
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                GPA: {scholarship.minGPA.toFixed(1)}+
              </Typography>
            </Box>
          )}
        </Box>

        {/* Tags/Chips */}
        <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
          <Chip label={getStatusLabel(scholarship.status)} color={getStatusColor(scholarship.status)} size="small" />
          <Chip label={`${scholarship.applicationCount} hồ sơ`} variant="outlined" size="small" />
          <Chip label={`${scholarship.awardedCount}/${scholarship.totalSlots} trao`} variant="outlined" size="small" />
          {scholarship.targetMajors && scholarship.targetMajors.length > 0 && (
            <Chip label={`${scholarship.targetMajors.length} ngành`} variant="outlined" size="small" color="primary" />
          )}
        </Box>

        {/* Target Majors */}
        {scholarship.targetMajors && scholarship.targetMajors.length > 0 && (
          <Box sx={{ mb: 2, p: 1.5, bgcolor: alpha(theme.palette.info.main, 0.05), borderRadius: 1 }}>
            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', mb: 0.5 }}>
              Ngành đích
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {scholarship.targetMajors.map((major) => (
                <Chip key={major} label={major} size="small" variant="filled" color="info" />
              ))}
            </Box>
          </Box>
        )}

        {/* Requirements */}
        {scholarship.requirements && scholarship.requirements.length > 0 && (
          <Box sx={{ mb: 2, p: 1.5, bgcolor: alpha(theme.palette.warning.main, 0.05), borderRadius: 1 }}>
            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', mb: 0.5 }}>
              Yêu cầu
            </Typography>
            <Stack spacing={0.5}>
              {scholarship.requirements.map((req, idx) => (
                <Typography key={idx} variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <span>•</span> {req}
                </Typography>
              ))}
            </Stack>
          </Box>
        )}

        {/* Action Buttons */}
        <Divider sx={{ my: 2 }} />
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            size="small"
            onClick={() => onView(scholarship.id)}
            startIcon={<Visibility />}
            sx={{ flex: '1 1 auto', minWidth: 150 }}
          >
            Xem hồ sơ ({scholarship.applicationCount})
          </Button>
          <Button
            variant="outlined"
            size="small"
            onClick={() => onEdit(scholarship.id)}
            startIcon={<Edit />}
            sx={{ flex: '1 1 auto', minWidth: 120 }}
          >
            Chỉnh sửa
          </Button>
          <Button
            variant="outlined"
            size="small"
            onClick={() => onDuplicate(scholarship.id)}
            startIcon={<ContentCopy />}
            sx={{ flex: '1 1 auto', minWidth: 120 }}
          >
            Sao chép
          </Button>
          <Button
            variant="outlined"
            color="error"
            size="small"
            onClick={() => onDelete(scholarship)}
            startIcon={<Delete />}
            sx={{ flex: '1 1 auto', minWidth: 100 }}
          >
            Xóa
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

// ==============================|| SCHOLARSHIPS PAGE ||============================== //

const Scholarships = () => {
  const theme = useTheme();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ScholarshipStatus | 'all'>('all');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [scholarshipToDelete, setScholarshipToDelete] = useState<ScholarshipListItem | null>(null);
  const [advancedFilterOpen, setAdvancedFilterOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [sortField, setSortField] = useState<'createdAt' | 'deadline' | 'amount'>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // API Calls
  const { data: scholarshipsData, isLoading, isError } = useScholarships({ page, limit: 10, search: searchQuery, status: statusFilter, sort: sortField, order: sortOrder });
  const { data: statsData } = useStatsSummary();
  const deleteScholarship = useDeleteScholarship();
  const duplicateScholarship = useDuplicateScholarship();

  const scholarships = scholarshipsData?.items || [];
  const totalCount = scholarshipsData?.total || 0;

  // Handlers
  const handleCreateScholarship = useCallback(() => {
    navigate('/hr/scholarships/create');
  }, [navigate]);

  const handleViewDetail = useCallback(
    (id: string) => {
      navigate(`/hr/scholarships/${id}`);
    },
    [navigate]
  );

  const handleViewApplications = useCallback(
    (id: string) => {
      navigate(`/hr/scholarships/${id}/applications`);
    },
    [navigate]
  );

  const handleEdit = useCallback(
    (id: string) => {
      navigate(`/hr/scholarships/${id}/edit`);
    },
    [navigate]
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
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
        <Box>
          <Typography variant="h3" sx={{ mb: 1, fontWeight: 700 }}>
            Quản lý Học bổng
          </Typography>
          <Typography color="text.secondary">Tạo và quản lý các chương trình học bổng cho sinh viên</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} size="large" onClick={handleCreateScholarship} sx={{ whiteSpace: 'nowrap' }}>
          Tạo học bổng
        </Button>
      </Box>

      {/* Error Alert */}
      {isError && (
        <Alert severity="error" sx={{ mb: 3 }} icon={<Warning />}>
          Không thể tải dữ liệu học bổng. Vui lòng kiểm tra kết nối hoặc thử lại sau.
        </Alert>
      )}

      <Box sx={{ mb: 3, width: '100%' }}>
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
      </Box>

      {/* Search & Filter */}
      <Paper sx={{ p: 2, mb: 3, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, minWidth: 250 }}>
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
        </Box>
        <Select value={statusFilter} onChange={handleStatusFilterChange} sx={{ minWidth: 200 }}>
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
      <Box sx={{ mb: 3 }}>
        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
            <CircularProgress />
          </Box>
        ) : scholarships.length > 0 ? (
          <>
            {scholarships.map((scholarship) => (
              <ScholarshipCard
                key={scholarship.id}
                scholarship={scholarship}
                onView={handleViewDetail}
                onEdit={handleEdit}
                onDuplicate={handleDuplicate}
                onDelete={handleDeleteClick}
              />
            ))}
            {/* Pagination */}
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mt: 3, flexWrap: 'wrap' }}>
              <Button disabled={page === 1} onClick={() => setPage(page - 1)} variant="outlined">
                Trước
              </Button>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Typography variant="body2">
                  Trang {page} / {Math.ceil(totalCount / 10)}
                </Typography>
              </Box>
              <Button disabled={page >= Math.ceil(totalCount / 10)} onClick={() => setPage(page + 1)} variant="outlined">
                Sau
              </Button>
            </Box>
          </>
        ) : (
          <Alert severity="info">Không có học bổng nào phù hợp với tiêu chỉ tìm kiếm</Alert>
        )}
      </Box>

      {/* Benefits Section - Full Width Dark Orange */}
      <Paper
        sx={{
          background: `linear-gradient(135deg, #D97706 0%, #B45309 100%)`,
          color: 'white',
          p: 4,
          borderRadius: 2,
          width: '100%',
          boxSizing: 'border-box' // Đảm bảo padding không làm tràn width
        }}
      >
        <Typography variant="h5" sx={{ mb: 3, fontWeight: 700, fontSize: '1.5rem' }}>
          🎓 Lợi ích của chương trình học bổng
        </Typography>

        <Stack
          direction={{ xs: 'column', md: 'row' }} // Mobile thì dọc, desktop thì ngang
          spacing={2}
          sx={{
            width: '100%',
            '& > *': { flex: 1 } // "Ép" cả 3 block phải chia đều 100% width
          }}
        >
          <Box sx={{ backgroundColor: 'rgba(255, 255, 255, 0.12)', p: 2.5, borderRadius: 1.5 }}>
            <Typography variant="h6" sx={{ mb: 1, fontWeight: 700 }}>
              3x
            </Typography>
            <Typography variant="body2" sx={{ fontSize: '0.95rem' }}>
              Tăng nhận diện thương hiệu
            </Typography>
          </Box>

          <Box sx={{ backgroundColor: 'rgba(255, 255, 255, 0.12)', p: 2.5, borderRadius: 1.5 }}>
            <Typography variant="h6" sx={{ mb: 1, fontWeight: 700 }}>
              85%
            </Typography>
            <Typography variant="body2" sx={{ fontSize: '0.95rem' }}>
              Sinh viên nhận học bổng quay lại làm việc
            </Typography>
          </Box>

          <Box sx={{ backgroundColor: 'rgba(255, 255, 255, 0.12)', p: 2.5, borderRadius: 1.5 }}>
            <Typography variant="h6" sx={{ mb: 1, fontWeight: 700 }}>
              Top tier
            </Typography>
            <Typography variant="body2" sx={{ fontSize: '0.95rem' }}>
              Thu hút ứng viên chất lượng cao
            </Typography>
          </Box>
        </Stack>
      </Paper>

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
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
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
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setAdvancedFilterOpen(false)}>Đóng</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Scholarships;
