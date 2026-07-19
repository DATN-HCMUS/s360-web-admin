import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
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
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import SearchIcon from '@mui/icons-material/Search';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import { useNavigate } from 'react-router-dom';
import { notifyError, notifySuccess } from 'utils/notification';
import { useAdminSchools, useDeleteAdminSchool, useUpsertAdminSchool } from '../hooks/useSchools';
import type { AdminSchool, AdminSchoolFilters, AdminSchoolStatus, AdminSchoolType, AdminUpsertSchoolInput } from '../model/types';

const SCHOOL_TYPE_OPTIONS: Array<{ value: AdminSchoolType | 'all'; label: string }> = [
  { value: 'all', label: 'Tất cả loại trường' },
  { value: 'university', label: 'Đại học' },
  { value: 'college', label: 'Cao đẳng' }
];

const SCHOOL_STATUS_OPTIONS: Array<{ value: AdminSchoolStatus | 'all'; label: string }> = [
  { value: 'all', label: 'Tất cả trạng thái' },
  { value: 'active', label: 'Đang hoạt động' },
  { value: 'inactive', label: 'Ngừng hoạt động' }
];

const formatDateTime = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '-' : date.toLocaleString('vi-VN');
};

const statusChipColor = (status: AdminSchoolStatus) => (status === 'active' ? 'success' : 'default');
const getSchoolStatusLabel = (status: AdminSchoolStatus) => (status === 'active' ? 'Đang hoạt động' : 'Ngừng hoạt động');

const emptySchoolForm: AdminUpsertSchoolInput = {
  code: '',
  name: '',
  type: 'university',
  city: '',
  status: 'active'
};

type SummaryCardProps = {
  label: string;
  value: string | number;
  helper: string;
};

const SummaryCard = ({ label, value, helper }: SummaryCardProps) => (
  <Card variant="outlined" sx={{ p: 2, borderRadius: 3, height: '100%' }}>
    <Stack spacing={0.5}>
      <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: 0.6 }}>
        {label}
      </Typography>
      <Typography variant="h4" fontWeight={700}>
        {value}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {helper}
      </Typography>
    </Stack>
  </Card>
);

export default function AdminSchoolsPage() {
  const navigate = useNavigate();
  const [schoolSearch, setSchoolSearch] = useState('');
  const [schoolType, setSchoolType] = useState<AdminSchoolType | 'all'>('all');
  const [schoolStatus, setSchoolStatus] = useState<AdminSchoolStatus | 'all'>('all');
  const [cityFilter, setCityFilter] = useState('all');
  const [schoolPage, setSchoolPage] = useState(0);
  const [schoolRowsPerPage, setSchoolRowsPerPage] = useState(10);
  const [schoolDialogOpen, setSchoolDialogOpen] = useState(false);
  const [schoolForm, setSchoolForm] = useState<AdminUpsertSchoolInput>(emptySchoolForm);
  const [deleteSchoolTarget, setDeleteSchoolTarget] = useState<AdminSchool | null>(null);

  const schoolFilters = useMemo<AdminSchoolFilters>(
    () => ({
      search: schoolSearch.trim() || undefined,
      type: schoolType,
      status: schoolStatus,
      city: cityFilter
    }),
    [schoolSearch, schoolType, schoolStatus, cityFilter]
  );

  const { data: schools = [], isLoading, isError } = useAdminSchools(schoolFilters);
  const upsertSchoolMutation = useUpsertAdminSchool();
  const deleteSchoolMutation = useDeleteAdminSchool();

  const cityOptions = useMemo(() => {
    const cities = new Set(schools.map((school) => school.city).filter(Boolean));
    return ['all', ...Array.from(cities).sort()];
  }, [schools]);

  const summary = useMemo(
    () => ({
      totalSchools: schools.length,
      activeSchools: schools.filter((school) => school.status === 'active').length,
      totalSubjects: schools.reduce((total, school) => total + school.subjectCount, 0),
      districts: new Set(schools.map((school) => school.district)).size
    }),
    [schools]
  );

  const pagedSchools = useMemo(() => {
    const start = schoolPage * schoolRowsPerPage;
    return schools.slice(start, start + schoolRowsPerPage);
  }, [schools, schoolPage, schoolRowsPerPage]);

  useEffect(() => {
    setSchoolPage(0);
  }, [schoolSearch, schoolType, schoolStatus, cityFilter]);

  const openCreateSchool = () => {
    setSchoolForm(emptySchoolForm);
    setSchoolDialogOpen(true);
  };

  const openEditSchool = (school: AdminSchool) => {
    setSchoolForm({
      id: school.id,
      code: school.code,
      name: school.name,
      type: school.type,
      city: school.city,
      status: school.status
    });
    setSchoolDialogOpen(true);
  };

  const closeSchoolDialog = () => {
    if (upsertSchoolMutation.isPending) return;
    setSchoolDialogOpen(false);
    setSchoolForm(emptySchoolForm);
  };

  const handleSaveSchool = async () => {
    if (!schoolForm.code.trim() || !schoolForm.name.trim()) {
      notifyError('Mã trường và tên trường là bắt buộc.');
      return;
    }

    try {
      await upsertSchoolMutation.mutateAsync(schoolForm);
      notifySuccess(schoolForm.id ? 'Đã cập nhật trường.' : 'Đã tạo trường.');
      closeSchoolDialog();
    } catch {
      notifyError('Không thể lưu thông tin trường.');
    }
  };

  const handleDeleteSchool = async () => {
    if (!deleteSchoolTarget) return;

    try {
      await deleteSchoolMutation.mutateAsync(deleteSchoolTarget.id);
      notifySuccess('Đã xóa trường.');
      setDeleteSchoolTarget(null);
    } catch {
      notifyError('Không thể xóa trường. Hãy xóa môn học liên quan hoặc dữ liệu sinh viên chặn thao tác trước.');
    }
  };

  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        alignItems={{ xs: 'stretch', md: 'center' }}
        justifyContent="space-between"
        spacing={2}
      >
        <Stack spacing={0.5}>
          <Typography variant="h3" fontWeight={700}>
            Quản lý trường học
          </Typography>
          <Typography color="text.secondary">Tìm kiếm trường và mở trang chi tiết để quản lý danh sách môn học.</Typography>
        </Stack>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openCreateSchool}>
          Thêm trường
        </Button>
      </Stack>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(4, 1fr)' }, gap: 2 }}>
        <SummaryCard label="Trường học" value={summary.totalSchools} helper={`${summary.activeSchools} trường đang hoạt động`} />
        <SummaryCard label="Môn học" value={summary.totalSubjects} helper="Trong danh sách đang hiển thị" />
        <SummaryCard label="Thành phố" value="TP.HCM" helper={`${summary.districts} quận/huyện đang có dữ liệu`} />
        <SummaryCard label="Thao tác" value="Quản lý" helper="Mở trang chi tiết của từng trường" />
      </Box>

      <Card variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
        <Stack spacing={2}>
          <Stack
            direction={{ xs: 'column', lg: 'row' }}
            alignItems={{ xs: 'stretch', lg: 'center' }}
            justifyContent="space-between"
            spacing={2}
          >
            <Stack direction="row" alignItems="center" spacing={1}>
              <SchoolOutlinedIcon color="primary" />
              <Box>
                <Typography variant="h5" fontWeight={700}>
                  Danh sách trường tại TP.HCM
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Dùng bộ lọc để tìm trường. Quản lý môn học được thực hiện trong trang chi tiết của từng trường.
                </Typography>
              </Box>
            </Stack>
            <Button endIcon={<ArrowForwardIcon />} variant="outlined" disabled>
              Chọn Quản lý ở bên dưới
            </Button>
          </Stack>

          <Stack direction={{ xs: 'column', lg: 'row' }} spacing={1.5}>
            <TextField
              label="Tìm kiếm trường"
              value={schoolSearch}
              onChange={(event) => setSchoolSearch(event.target.value)}
              size="small"
              sx={{ minWidth: { xs: '100%', lg: 340 } }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                )
              }}
            />
            <TextField
              select
              label="Loại trường"
              value={schoolType}
              onChange={(event) => setSchoolType(event.target.value as AdminSchoolType | 'all')}
              size="small"
              sx={{ minWidth: 170 }}
            >
              {SCHOOL_TYPE_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Trạng thái"
              value={schoolStatus}
              onChange={(event) => setSchoolStatus(event.target.value as AdminSchoolStatus | 'all')}
              size="small"
              sx={{ minWidth: 170 }}
            >
              {SCHOOL_STATUS_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Thành phố"
              value={cityFilter}
              onChange={(event) => setCityFilter(event.target.value)}
              size="small"
              sx={{ minWidth: 190 }}
            >
              {cityOptions.map((city) => (
                <MenuItem key={city} value={city}>
                  {city === 'all' ? 'Tất cả thành phố' : city}
                </MenuItem>
              ))}
            </TextField>
          </Stack>

          {isLoading && (
            <Stack alignItems="center" sx={{ py: 4 }}>
              <CircularProgress />
            </Stack>
          )}
          {isError && <Alert severity="error">Không thể tải danh sách trường.</Alert>}
          {!isLoading && !isError && schools.length === 0 && (
            <Alert severity="info">Không có trường nào phù hợp với bộ lọc hiện tại.</Alert>
          )}

          {!isLoading && schools.length > 0 && (
            <>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Trường</TableCell>
                      <TableCell>Địa điểm</TableCell>
                      <TableCell>Môn học</TableCell>
                      <TableCell>Trạng thái</TableCell>
                      <TableCell>Cập nhật</TableCell>
                      <TableCell align="right">Thao tác</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {pagedSchools.map((school) => {
                      const schoolCodeLabel =
                        school.shortName && school.shortName !== school.code ? `${school.code} - ${school.shortName}` : school.code;

                      return (
                        <TableRow key={school.id} hover>
                          <TableCell sx={{ minWidth: 320 }}>
                            <Typography variant="body2" fontWeight={700}>
                              {school.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {schoolCodeLabel}
                            </Typography>
                            {school.description && (
                              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                {school.description}
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" fontWeight={600}>
                              {school.district}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {school.address}
                            </Typography>
                          </TableCell>
                          <TableCell>{school.subjectCount}</TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              label={getSchoolStatusLabel(school.status)}
                              color={statusChipColor(school.status)}
                              sx={{ textTransform: 'none' }}
                            />
                          </TableCell>
                          <TableCell>{formatDateTime(school.updatedAt)}</TableCell>
                          <TableCell align="right">
                            <Stack direction="row" justifyContent="flex-end" spacing={0.75}>
                              <Button
                                size="small"
                                variant="contained"
                                endIcon={<OpenInNewIcon />}
                                onClick={() => navigate(`/admin/schools/${school.id}`)}
                                sx={{ minWidth: 112 }}
                              >
                                Quản lý
                              </Button>
                              <Tooltip title="Chỉnh sửa trường">
                                <IconButton size="small" color="primary" onClick={() => openEditSchool(school)}>
                                  <EditOutlinedIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Xóa trường">
                                <IconButton size="small" color="error" onClick={() => setDeleteSchoolTarget(school)}>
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
                count={schools.length}
                page={schoolPage}
                rowsPerPage={schoolRowsPerPage}
                onPageChange={(_, nextPage) => setSchoolPage(nextPage)}
                onRowsPerPageChange={(event) => {
                  setSchoolRowsPerPage(Number(event.target.value));
                  setSchoolPage(0);
                }}
                rowsPerPageOptions={[5, 10, 25]}
                labelRowsPerPage="Số dòng mỗi trang:"
                labelDisplayedRows={({ from, to, count }) => `${from}-${to} trên ${count !== -1 ? count : `hơn ${to}`}`}
              />
            </>
          )}
        </Stack>
      </Card>

      <Dialog open={schoolDialogOpen} onClose={closeSchoolDialog} fullWidth maxWidth="sm">
        <DialogTitle>{schoolForm.id ? 'Chỉnh sửa trường' : 'Tạo trường'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <TextField
              label="Mã trường"
              value={schoolForm.code}
              onChange={(event) => setSchoolForm((prev) => ({ ...prev, code: event.target.value }))}
              fullWidth
              autoFocus
            />
            <TextField
              label="Tên trường"
              value={schoolForm.name}
              onChange={(event) => setSchoolForm((prev) => ({ ...prev, name: event.target.value }))}
              fullWidth
            />
            <TextField
              select
              label="Loại trường"
              value={schoolForm.type}
              onChange={(event) => setSchoolForm((prev) => ({ ...prev, type: event.target.value as AdminSchoolType }))}
              fullWidth
            >
              {SCHOOL_TYPE_OPTIONS.filter((option) => option.value !== 'all').map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Thành phố"
              value={schoolForm.city}
              onChange={(event) => setSchoolForm((prev) => ({ ...prev, city: event.target.value }))}
              fullWidth
            />
            <TextField
              select
              label="Trạng thái"
              value={schoolForm.status}
              onChange={(event) => setSchoolForm((prev) => ({ ...prev, status: event.target.value as AdminSchoolStatus }))}
              fullWidth
            >
              {SCHOOL_STATUS_OPTIONS.filter((option) => option.value !== 'all').map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={closeSchoolDialog} disabled={upsertSchoolMutation.isPending}>
            Hủy
          </Button>
          <Button variant="contained" onClick={handleSaveSchool} disabled={upsertSchoolMutation.isPending}>
            {upsertSchoolMutation.isPending ? 'Đang lưu...' : 'Lưu trường'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={Boolean(deleteSchoolTarget)}
        onClose={() => !deleteSchoolMutation.isPending && setDeleteSchoolTarget(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Xóa trường</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            {deleteSchoolTarget
              ? `Bạn có chắc muốn xóa "${deleteSchoolTarget.name}" không? Các môn học liên quan cũng sẽ bị xóa nếu không có dữ liệu sinh viên đang chặn thao tác này.`
              : ''}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteSchoolTarget(null)} disabled={deleteSchoolMutation.isPending}>
            Hủy
          </Button>
          <Button color="error" variant="contained" onClick={handleDeleteSchool} disabled={deleteSchoolMutation.isPending}>
            {deleteSchoolMutation.isPending ? 'Đang xóa...' : 'Xóa'}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
