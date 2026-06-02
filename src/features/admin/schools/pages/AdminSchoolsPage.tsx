import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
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
  Typography
} from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import SearchIcon from '@mui/icons-material/Search';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import { useNavigate } from 'react-router-dom';
import { useAdminSchools } from '../hooks/useSchools';
import type { AdminSchoolFilters, AdminSchoolStatus, AdminSchoolType } from '../model/types';

const SCHOOL_TYPE_OPTIONS: Array<{ value: AdminSchoolType | 'all'; label: string }> = [
  { value: 'all', label: 'All types' },
  { value: 'university', label: 'University' },
  { value: 'college', label: 'College' }
];

const SCHOOL_STATUS_OPTIONS: Array<{ value: AdminSchoolStatus | 'all'; label: string }> = [
  { value: 'all', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' }
];

const formatDateTime = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '-' : date.toLocaleString('vi-VN');
};

const statusChipColor = (status: AdminSchoolStatus) => (status === 'active' ? 'success' : 'default');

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
            School Management
          </Typography>
          <Typography color="text.secondary">Search institutions, then open a school workspace to manage its subjects.</Typography>
        </Stack>
      </Stack>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(4, 1fr)' }, gap: 2 }}>
        <SummaryCard label="Schools" value={summary.totalSchools} helper={`${summary.activeSchools} active`} />
        <SummaryCard label="Subjects" value={summary.totalSubjects} helper="Across visible schools" />
        <SummaryCard label="City" value="HCMC" helper={`${summary.districts} districts represented`} />
        <SummaryCard label="Workflow" value="Manage" helper="Open detail page per school" />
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
                  Ho Chi Minh City Schools
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Use filters to find a school. Subject CRUD lives on each school's detail page.
                </Typography>
              </Box>
            </Stack>
            <Button endIcon={<ArrowForwardIcon />} variant="outlined" disabled>
              Select Manage below
            </Button>
          </Stack>

          <Stack direction={{ xs: 'column', lg: 'row' }} spacing={1.5}>
            <TextField
              label="Search schools"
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
              label="Type"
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
              label="Status"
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
              label="City"
              value={cityFilter}
              onChange={(event) => setCityFilter(event.target.value)}
              size="small"
              sx={{ minWidth: 190 }}
            >
              {cityOptions.map((city) => (
                <MenuItem key={city} value={city}>
                  {city === 'all' ? 'All cities' : city}
                </MenuItem>
              ))}
            </TextField>
          </Stack>

          {isLoading && (
            <Stack alignItems="center" sx={{ py: 4 }}>
              <CircularProgress />
            </Stack>
          )}
          {isError && <Alert severity="error">Failed to load schools.</Alert>}
          {!isLoading && !isError && schools.length === 0 && <Alert severity="info">No schools match this filter.</Alert>}

          {!isLoading && schools.length > 0 && (
            <>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>School</TableCell>
                      <TableCell>Location</TableCell>
                      <TableCell>Subjects</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Updated</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {pagedSchools.map((school) => (
                      <TableRow key={school.id} hover>
                        <TableCell sx={{ minWidth: 320 }}>
                          <Typography variant="body2" fontWeight={700}>
                            {school.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {school.code} - {school.shortName}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                            {school.description}
                          </Typography>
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
                            label={school.status}
                            color={statusChipColor(school.status)}
                            sx={{ textTransform: 'capitalize' }}
                          />
                        </TableCell>
                        <TableCell>{formatDateTime(school.updatedAt)}</TableCell>
                        <TableCell align="right">
                          <Button
                            size="small"
                            variant="contained"
                            endIcon={<OpenInNewIcon />}
                            onClick={() => navigate(`/admin/finance/schools/${school.id}`)}
                            sx={{ minWidth: 112 }}
                          >
                            Manage
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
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
              />
            </>
          )}
        </Stack>
      </Card>
    </Stack>
  );
}
