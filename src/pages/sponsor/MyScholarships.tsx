/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Box,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Stack,
  Tabs,
  Tab,
  TextField,
  InputAdornment,
  Menu,
  MenuItem,
  ListItemIcon,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Skeleton
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MainCard from 'components/cards/MainCard';
import { notifyError, notifySuccess } from 'utils/notification';
import { useDeleteScholarship, useScholarships, useUpdateScholarship } from 'services/scholarshipService';
import type { Scholarship as ApiScholarship } from 'types';
import {
  Add,
  Search,
  MoreVert,
  Edit,
  Delete,
  Visibility,
  PauseCircle,
  PlayCircle,
  EmojiEvents,
  AttachMoney,
  PeopleAlt
} from '@mui/icons-material';
import { useSponsorOrganization } from './useSponsorOrganization';

interface Scholarship {
  id: string;
  name: string;
  amount: number;
  numberOfAwards: number;
  applications: number;
  status: 'active' | 'paused' | 'closed' | 'draft';
  startDate: string;
  endDate: string;
  isRecurring: boolean;
}

export default function MyScholarships() {
  const theme = useTheme();
  const navigate = useNavigate();
  const { providerId, providerName, isLoadingOrganization } = useSponsorOrganization();
  const [tabValue, setTabValue] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedScholarship, setSelectedScholarship] = useState<Scholarship | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const listParams = useMemo(
    () => ({
      page: 1,
      limit: 50,
      ...(providerId ? { provider_id: providerId } : providerName ? { provider: providerName } : {})
    }),
    [providerId, providerName]
  );

  const canLoadScholarships = Boolean(providerId || providerName);
  const { data: scholarshipList, isLoading } = useScholarships(listParams, { enabled: canLoadScholarships });
  const updateScholarship = useUpdateScholarship();
  const deleteScholarship = useDeleteScholarship();

  const statusConfig = {
    active: { label: 'Đang mở', color: 'success' as const },
    paused: { label: 'Tạm dừng', color: 'warning' as const },
    closed: { label: 'Đã đóng', color: 'error' as const },
    draft: { label: 'Nháp', color: 'default' as const }
  };

  const tabs = [
    { label: 'Tất cả', value: 'all' },
    { label: 'Đang mở', value: 'active' },
    { label: 'Tạm dừng', value: 'paused' },
    { label: 'Đã đóng', value: 'closed' },
    { label: 'Nháp', value: 'draft' }
  ];

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, scholarship: Scholarship) => {
    setAnchorEl(event.currentTarget);
    setSelectedScholarship(scholarship);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedScholarship(null);
  };

  const handleView = () => {
    if (selectedScholarship) {
      navigate(`/sponsor/scholarships/${selectedScholarship.id}`);
    }
    handleMenuClose();
  };

  const handleEdit = () => {
    if (selectedScholarship) {
      navigate(`/sponsor/scholarships/${selectedScholarship.id}/edit`);
    }
    handleMenuClose();
  };

  const handlePauseResume = () => {
    if (!selectedScholarship) {
      return;
    }

    const target = (scholarshipList?.items || []).find((item) => item.id === selectedScholarship.id);
    if (!target) {
      notifyError('Không tìm thấy học bổng để cập nhật.');
      return;
    }

    const nextActive = !(target.isActive ?? true);
    updateScholarship.mutate(
      { id: target.id, payload: { isActive: nextActive } },
      {
        onSuccess: () => {
          notifySuccess(nextActive ? 'Đã mở lại học bổng.' : 'Đã tạm dừng học bổng.');
        },
        onError: (error: any) => {
          notifyError(error?.response?.data?.message || 'Không thể cập nhật trạng thái học bổng.');
        }
      }
    );
    handleMenuClose();
  };

  const handleDeleteClick = () => {
    setDeleteDialogOpen(true);
    handleMenuClose();
  };

  const handleDelete = () => {
    if (!selectedScholarship) {
      return;
    }

    deleteScholarship.mutate(selectedScholarship.id, {
      onSuccess: () => {
        notifySuccess('Đã xóa học bổng.');
      },
      onError: (error: any) => {
        notifyError(error?.response?.data?.message || 'Không thể xóa học bổng.');
      }
    });
    setDeleteDialogOpen(false);
    setSelectedScholarship(null);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('vi-VN');
  };

  const normalizeScholarship = (item: ApiScholarship): Scholarship => {
    const now = new Date();
    const deadline = item.applicationDeadline ? new Date(item.applicationDeadline) : null;
    const isClosed = deadline ? deadline.getTime() < now.getTime() : false;
    const status: Scholarship['status'] = item.isActive === false ? 'paused' : isClosed ? 'closed' : 'active';

    return {
      id: item.id,
      name: item.name,
      amount: Number(item.amount || 0),
      numberOfAwards: item.quantity || 0,
      applications: item.applicationCount || 0,
      status,
      startDate: item.createdAt ? new Date(item.createdAt).toISOString().split('T')[0] : '',
      endDate: item.applicationDeadline ? new Date(item.applicationDeadline).toISOString().split('T')[0] : '',
      isRecurring: false
    };
  };

  const scholarships = useMemo(() => (scholarshipList?.items || []).map(normalizeScholarship), [scholarshipList?.items]);

  // Filter scholarships
  const filteredScholarships = scholarships.filter((s) => {
    const matchesTab = tabValue === 0 || s.status === tabs[tabValue].value;
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <Box>
      {/* Header */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" fontWeight={700} gutterBottom>
            Học bổng của tôi
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Quản lý tất cả học bổng bạn đã tạo
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} size="large" onClick={() => navigate('/sponsor/create')}>
          Tạo học bổng mới
        </Button>
      </Stack>

      {/* Stats Cards */}
      <Stack direction="row" spacing={2} mb={3}>
        <MainCard contentSX={{ p: 2 }}>
          <Stack direction="row" alignItems="center" spacing={2}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 2,
                bgcolor: 'primary.lighter',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <EmojiEvents sx={{ color: 'primary.dark' }} />
            </Box>
            <Box>
              <Typography variant="h4" fontWeight={700}>
                {isLoading || isLoadingOrganization ? <Skeleton width={40} /> : scholarships.length}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Tổng học bổng
              </Typography>
            </Box>
          </Stack>
        </MainCard>

        <MainCard contentSX={{ p: 2 }}>
          <Stack direction="row" alignItems="center" spacing={2}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 2,
                bgcolor: 'success.lighter',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <PlayCircle sx={{ color: 'success.dark' }} />
            </Box>
            <Box>
              <Typography variant="h4" fontWeight={700}>
                {isLoading || isLoadingOrganization ? <Skeleton width={40} /> : scholarships.filter((s) => s.status === 'active').length}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Đang hoạt động
              </Typography>
            </Box>
          </Stack>
        </MainCard>

        <MainCard contentSX={{ p: 2 }}>
          <Stack direction="row" alignItems="center" spacing={2}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 2,
                bgcolor: 'warning.lighter',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <PeopleAlt sx={{ color: 'warning.dark' }} />
            </Box>
            <Box>
              <Typography variant="h4" fontWeight={700}>
                {isLoading || isLoadingOrganization ? <Skeleton width={40} /> : scholarships.reduce((sum, s) => sum + s.applications, 0)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Tổng hồ sơ
              </Typography>
            </Box>
          </Stack>
        </MainCard>

        <MainCard contentSX={{ p: 2 }}>
          <Stack direction="row" alignItems="center" spacing={2}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 2,
                bgcolor: 'info.lighter',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <AttachMoney sx={{ color: 'info.dark' }} />
            </Box>
            <Box>
              <Typography variant="h4" fontWeight={700}>
                {isLoading || isLoadingOrganization ? (
                  <Skeleton width={100} />
                ) : (
                  formatCurrency(scholarships.reduce((sum, s) => sum + s.amount * s.numberOfAwards, 0)).replace('₫', '')
                )}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Tổng ngân sách
              </Typography>
            </Box>
          </Stack>
        </MainCard>
      </Stack>

      <MainCard
        content={false}
        secondary={
          <TextField
            placeholder="Tìm kiếm học bổng..."
            size="small"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search fontSize="small" />
                </InputAdornment>
              )
            }}
            sx={{ width: 300 }}
          />
        }
      >
        {/* Tabs */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 3 }}>
          <Tabs value={tabValue} onChange={handleTabChange}>
            {tabs.map((tab) => (
              <Tab key={tab.value} label={tab.label} />
            ))}
          </Tabs>
        </Box>

        {/* Table */}
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Tên học bổng</TableCell>
                <TableCell align="right">Giá trị</TableCell>
                <TableCell align="center">Số suất</TableCell>
                <TableCell align="center">Ứng viên</TableCell>
                <TableCell align="center">Thời gian</TableCell>
                <TableCell align="center">Trạng thái</TableCell>
                <TableCell align="center">Hành động</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading || isLoadingOrganization ? (
                Array.from(new Array(5)).map((_, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <Skeleton width={200} />
                    </TableCell>
                    <TableCell align="right">
                      <Skeleton width={100} />
                    </TableCell>
                    <TableCell align="center">
                      <Skeleton width={40} />
                    </TableCell>
                    <TableCell align="center">
                      <Skeleton width={40} />
                    </TableCell>
                    <TableCell align="center">
                      <Skeleton width={120} />
                    </TableCell>
                    <TableCell align="center">
                      <Skeleton width={100} />
                    </TableCell>
                    <TableCell align="center">
                      <Skeleton width={40} />
                    </TableCell>
                  </TableRow>
                ))
              ) : !providerId ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                    <Typography variant="body2" color="text.secondary">
                      Chưa xác định được tổ chức sponsor.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : filteredScholarships.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                    <Typography variant="body2" color="text.secondary">
                      Không tìm thấy học bổng nào
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredScholarships.map((scholarship) => (
                  <TableRow
                    key={scholarship.id}
                    hover
                    sx={{ cursor: 'pointer' }}
                    onClick={() => navigate(`/sponsor/scholarships/${scholarship.id}`)}
                  >
                    <TableCell>
                      <Stack spacing={0.5}>
                        <Typography variant="subtitle2" fontWeight={600}>
                          {scholarship.name}
                        </Typography>
                        {scholarship.isRecurring && (
                          <Chip label="Định kỳ" size="small" color="info" sx={{ width: 'fit-content', color: theme.palette.info.dark }} />
                        )}
                      </Stack>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight={600} color="primary.main">
                        {formatCurrency(scholarship.amount)}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body2">{scholarship.numberOfAwards}</Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip label={scholarship.applications} size="small" color={scholarship.applications > 0 ? 'primary' : 'default'} />
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="caption" color="text.secondary" display="block">
                        {formatDate(scholarship.startDate)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        đến {formatDate(scholarship.endDate)}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={statusConfig[scholarship.status].label}
                        color={statusConfig[scholarship.status].color}
                        size="small"
                        sx={{
                          bgcolor:
                            statusConfig[scholarship.status].color === 'default'
                              ? 'grey.300'
                              : `${statusConfig[scholarship.status].color}.main`,
                          color: 'common.black',
                          fontWeight: 600
                        }}
                      />
                    </TableCell>
                    <TableCell align="center" onClick={(e) => e.stopPropagation()}>
                      <IconButton size="small" onClick={(e) => handleMenuOpen(e, scholarship)}>
                        <MoreVert fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </MainCard>

      {/* Action Menu */}
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
        <MenuItem onClick={handleView}>
          <ListItemIcon>
            <Visibility fontSize="small" />
          </ListItemIcon>
          Xem chi tiết
        </MenuItem>
        <MenuItem onClick={handleEdit}>
          <ListItemIcon>
            <Edit fontSize="small" />
          </ListItemIcon>
          Chỉnh sửa
        </MenuItem>
        <MenuItem onClick={handlePauseResume}>
          <ListItemIcon>
            {selectedScholarship?.status === 'active' ? <PauseCircle fontSize="small" /> : <PlayCircle fontSize="small" />}
          </ListItemIcon>
          {selectedScholarship?.status === 'active' ? 'Tạm dừng' : 'Tiếp tục'}
        </MenuItem>
        <MenuItem onClick={handleDeleteClick} sx={{ color: 'error.main' }}>
          <ListItemIcon>
            <Delete fontSize="small" color="error" />
          </ListItemIcon>
          Xóa
        </MenuItem>
      </Menu>

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Xác nhận xóa</DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            Hành động này không thể hoàn tác!
          </Alert>
          <Typography>
            Bạn có chắc chắn muốn xóa học bổng <strong>{selectedScholarship?.name}</strong>?
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
            Tất cả dữ liệu liên quan (hồ sơ ứng viên, thống kê) sẽ bị xóa vĩnh viễn.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Hủy</Button>
          <Button variant="contained" color="error" onClick={handleDelete}>
            Xóa
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
