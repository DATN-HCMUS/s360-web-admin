/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Grid,
  Typography,
  Box,
  Stack,
  Chip,
  TextField,
  InputAdornment,
  MenuItem,
  Button,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tab,
  Tabs,
  Avatar,
  Alert,
  Skeleton
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { Search, FilterList, Visibility, Delete, Business, AttachMoney, CalendarToday, Refresh } from '@mui/icons-material';
import MainCard from 'components/cards/MainCard';
import { gridSpacing } from 'config/constants';
import { getScholarshipProgramStatusConfig } from 'utils/statusUtils';
import { useScholarships } from 'services/scholarshipService';

const getStatusConfig = (status: string, deadline?: string) => {
  return getScholarshipProgramStatusConfig(status, deadline);
};

const ScholarshipList = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedScholarship, setSelectedScholarship] = useState<any>(null);
  const [deleteReason, setDeleteReason] = useState('');
  const [page] = useState(1);
  const [limit] = useState(50);

  const listParams = useMemo(
    () => ({
      page,
      limit,
      search: searchQuery || undefined,
      active: filterStatus === 'OPEN' ? 'true' : filterStatus === 'CLOSED' ? 'false' : undefined
    }),
    [page, limit, searchQuery, filterStatus]
  );

  const { data: scholarshipList, isLoading } = useScholarships(listParams);
  const scholarships = scholarshipList?.items || [];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      notation: 'compact',
      maximumFractionDigits: 1
    }).format(amount);
  };

  // Filter scholarships locally for tabs
  const filteredScholarships = scholarships.filter((s) => {
    const matchesTab =
      tabValue === 0 || // All
      (tabValue === 1 && !s.isActive) || // Placeholder for PENDING/DRAFT if needed
      (tabValue === 2 && s.isActive) ||
      (tabValue === 3 && !s.isActive && s.applicationDeadline && new Date(s.applicationDeadline) < new Date());

    return matchesTab;
  });

  const tabCounts = {
    all: scholarshipList?.meta?.total ?? scholarships.length,
    pending: scholarships.filter((s) => !s.isActive).length,
    active: scholarships.filter((s) => s.isActive).length,
    closed: scholarships.filter((s) => !s.isActive && s.applicationDeadline && new Date(s.applicationDeadline) < new Date()).length
  };

  const handleDeleteClick = (scholarship: any) => {
    setSelectedScholarship(scholarship);
    setDeleteReason('');
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    console.log('Delete scholarship:', selectedScholarship?.id, 'Reason:', deleteReason);
    // TODO: Call API to delete scholarship and notify sponsor
    setDeleteDialogOpen(false);
    setSelectedScholarship(null);
  };

  return (
    <Grid container spacing={gridSpacing}>
      {/* Header */}
      <Grid size={12}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="h3" gutterBottom sx={{ color: theme.palette.primary.main, fontWeight: 700 }}>
              Danh sách Học bổng
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Quản lý và phê duyệt các chương trình học bổng
            </Typography>
          </Box>
          <Button variant="contained" startIcon={<Refresh />} onClick={() => window.location.reload()}>
            Làm mới
          </Button>
        </Stack>
      </Grid>

      {/* Info Alert - Read-only mode */}
      <Grid size={12}>
        <Alert severity="info">
          <Typography variant="subtitle2" fontWeight={600} gutterBottom>
            Chế độ Giám sát (Read-only)
          </Typography>
          <Typography variant="caption">
            Admin có thể xem và theo dõi tất cả học bổng trong hệ thống. Đối tác (Sponsor) tự quản lý và phê duyệt hồ sơ học bổng của mình.
            Admin chỉ can thiệp khi có vấn đề hệ thống hoặc gian lận nghiêm trọng.
          </Typography>
        </Alert>
      </Grid>

      {/* Filters & Tabs */}
      <Grid size={12}>
        <MainCard>
          <Stack spacing={3}>
            {/* Search and Filter */}
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                fullWidth
                placeholder="Tìm kiếm theo tên học bổng hoặc nhà tài trợ..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  )
                }}
              />
              <TextField
                select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                sx={{ minWidth: 200 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <FilterList />
                    </InputAdornment>
                  )
                }}
              >
                <MenuItem value="ALL">Tất cả trạng thái</MenuItem>
                <MenuItem value="PENDING_APPROVAL">Chờ duyệt</MenuItem>
                <MenuItem value="APPROVED">Đã duyệt</MenuItem>
                <MenuItem value="OPEN">Đang mở</MenuItem>
                <MenuItem value="CLOSED">Đã đóng</MenuItem>
                <MenuItem value="REJECTED">Từ chối</MenuItem>
              </TextField>
            </Stack>

            {/* Tabs */}
            <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} variant="scrollable">
              <Tab label={`Tất cả (${tabCounts.all})`} />
              <Tab label={`Chờ duyệt (${tabCounts.pending})`} />
              <Tab label={`Đang hoạt động (${tabCounts.active})`} />
              <Tab label={`Đã kết thúc (${tabCounts.closed})`} />
            </Tabs>
          </Stack>
        </MainCard>
      </Grid>

      {/* Scholarships List */}
      <Grid size={12}>
        <MainCard>
          {isLoading ? (
            <Box sx={{ p: 2 }}>
              <Skeleton variant="text" sx={{ fontSize: '2rem', width: '30%', mb: 2 }} />
              <Skeleton variant="rectangular" width="100%" height={400} />
            </Box>
          ) : filteredScholarships.length === 0 ? (
            <Alert severity="info">Không tìm thấy học bổng phù hợp</Alert>
          ) : (
            <Box sx={{ overflowX: 'auto' }}>
              <Box
                component="table"
                sx={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  '& th': {
                    textAlign: 'left',
                    padding: '12px 16px',
                    backgroundColor: theme.palette.grey[100],
                    borderBottom: `2px solid ${theme.palette.divider}`,
                    fontWeight: 600,
                    color: theme.palette.text.secondary,
                    fontSize: '0.875rem',
                    whiteSpace: 'nowrap'
                  },
                  '& td': {
                    padding: '16px',
                    borderBottom: `1px solid ${theme.palette.divider}`,
                    verticalAlign: 'top'
                  },
                  '& tbody tr:hover': {
                    backgroundColor: theme.palette.action.hover
                  }
                }}
              >
                <thead>
                  <tr>
                    <th>Học bổng</th>
                    <th>Nhà tài trợ</th>
                    <th>Giá trị / Số suất</th>
                    <th>Điều kiện</th>
                    <th>Thời gian</th>
                    <th>Hồ sơ</th>
                    <th>Trạng thái</th>
                    <th>Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredScholarships.map((scholarship) => {
                    const statusConfig = getStatusConfig(
                      scholarship.isActive ? (scholarship.applicationDeadline ? 'OPEN' : 'APPROVED') : 'CLOSED',
                      scholarship.applicationDeadline
                    );
                    return (
                      <tr key={scholarship.id}>
                        <td style={{ minWidth: '250px' }}>
                          <Stack spacing={0.5}>
                            <Typography variant="body2" fontWeight={600}>
                              {scholarship.name}
                            </Typography>
                            {scholarship.isRecurring && (
                              <Stack direction="row" spacing={0.5} alignItems="center">
                                <Refresh sx={{ fontSize: 14, color: theme.palette.info.main }} />
                                <Typography variant="caption" color="info.main" fontWeight={600}>
                                  Lặp lại {scholarship.recurringType === 'SEMESTER' ? 'theo học kỳ' : 'hàng năm'}
                                </Typography>
                              </Stack>
                            )}
                          </Stack>
                        </td>
                        <td style={{ minWidth: '180px' }}>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Avatar
                              sx={{
                                width: 32,
                                height: 32,
                                bgcolor: theme.palette.primary.light
                              }}
                            >
                              <Business sx={{ fontSize: 18 }} />
                            </Avatar>
                            <Box>
                              <Typography variant="body2" fontWeight={500}>
                                {scholarship.provider || 'N/A'}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                Đối tác
                              </Typography>
                            </Box>
                          </Stack>
                        </td>
                        <td>
                          <Stack spacing={0.5}>
                            <Stack direction="row" spacing={0.5} alignItems="center">
                              <AttachMoney sx={{ fontSize: 16, color: theme.palette.success.main }} />
                              <Typography variant="body2" fontWeight={600} color="success.main">
                                {formatCurrency(scholarship.amount || 0)}
                              </Typography>
                            </Stack>
                            <Typography variant="caption" color="text.secondary">
                              {scholarship.quantity || 0} suất
                            </Typography>
                          </Stack>
                        </td>
                        <td style={{ minWidth: '150px' }}>
                          <Stack spacing={0.5}>
                            <Typography variant="caption" color="text.secondary">
                              GPA tối thiểu:{' '}
                              <strong>
                                {scholarship.minimumGpa !== undefined && scholarship.minimumGpa !== null
                                  ? `${scholarship.minimumGpa}/${Number(scholarship.minimumGpaScale ?? 4) === 10 ? 10 : 4}`
                                  : 'N/A'}
                              </strong>
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {scholarship.targetMajors?.length || 0} ngành
                            </Typography>
                          </Stack>
                        </td>
                        <td style={{ minWidth: '140px' }}>
                          <Stack spacing={0.5}>
                            <Stack direction="row" spacing={0.5} alignItems="center">
                              <CalendarToday sx={{ fontSize: 12, color: theme.palette.text.secondary }} />
                              <Typography variant="caption">
                                {scholarship.startDate ? new Date(scholarship.startDate).toLocaleDateString('vi-VN') : 'N/A'}
                              </Typography>
                            </Stack>
                            <Typography variant="caption" color="text.secondary">
                              đến{' '}
                              {scholarship.applicationDeadline
                                ? new Date(scholarship.applicationDeadline).toLocaleDateString('vi-VN')
                                : 'N/A'}
                            </Typography>
                          </Stack>
                        </td>
                        <td>
                          <Chip
                            label={`${scholarship.applicationCount || 0}`}
                            size="small"
                            color={(scholarship.applicationCount || 0) > 10 ? 'success' : 'default'}
                            sx={{ fontWeight: 600 }}
                          />
                        </td>
                        <td>
                          <Chip
                            label={statusConfig.label}
                            color={statusConfig.color}
                            size="small"
                            sx={{
                              fontWeight: 600,
                              color: ['warning', 'info', 'success', 'error'].includes(statusConfig.color)
                                ? theme.palette[statusConfig.color as 'primary'].dark
                                : 'inherit'
                            }}
                          />
                        </td>
                        <td>
                          <Stack direction="row" spacing={0.5}>
                            <Tooltip title="Xem chi tiết">
                              <IconButton size="small" color="info" onClick={() => navigate(`/admin/scholarships/${scholarship.id}`)}>
                                <Visibility fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Xóa học bổng">
                              <IconButton size="small" color="error" onClick={() => handleDeleteClick(scholarship)}>
                                <Delete fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </Box>
            </Box>
          )}
        </MainCard>
      </Grid>

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Typography variant="h5" fontWeight={600} color="error.main">
            Xóa học bổng
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Alert severity="error">
              <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                Hành động này không thể hoàn tác!
              </Typography>
              <Typography variant="body2">
                Bạn đang xóa học bổng: <strong>{selectedScholarship?.name}</strong>
              </Typography>
              <Typography variant="body2">
                Đối tác: <strong>{selectedScholarship?.provider}</strong>
              </Typography>
            </Alert>

            <Alert severity="info">
              Lý do xóa sẽ được gửi email thông báo đến đối tác. Học bổng sẽ bị đánh dấu là "Đã xóa bởi Admin" và không thể khôi phục.
            </Alert>

            <TextField
              fullWidth
              multiline
              rows={4}
              label="Lý do xóa học bổng *"
              placeholder="Nhập lý do xóa học bổng (vi phạm chính sách, nội dung không phù hợp, gian lận...)"
              value={deleteReason}
              onChange={(e) => setDeleteReason(e.target.value)}
              helperText="Lý do này sẽ được gửi thông báo cho đối tác qua email"
              required
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Hủy</Button>
          <Button variant="contained" color="error" onClick={handleConfirmDelete} disabled={!deleteReason.trim()} startIcon={<Delete />}>
            Xác nhận xóa
          </Button>
        </DialogActions>
      </Dialog>
    </Grid>
  );
};

export default ScholarshipList;
