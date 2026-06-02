import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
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
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import LanguageIcon from '@mui/icons-material/Language';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import SearchIcon from '@mui/icons-material/Search';
import { notifyError, notifySuccess } from 'utils/notification';
import { useAdminSchool, useAdminSchoolSubjects, useDeleteAdminSubject, useUpsertAdminSubject } from '../hooks/useSchools';
import type { AdminSubject, AdminSubjectGradeScale, AdminSubjectStatus, AdminUpsertSubjectInput } from '../model/types';

const SUBJECT_STATUS_OPTIONS: Array<{ value: AdminSubjectStatus | 'all'; label: string }> = [
  { value: 'all', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'draft', label: 'Draft' }
];

const GRADE_SCALE_OPTIONS: Array<{ value: AdminSubjectGradeScale | 'all'; label: string }> = [
  { value: 'all', label: 'All grade scales' },
  { value: '10', label: '10-point' },
  { value: '4.0', label: '4.0 GPA' },
  { value: 'letter', label: 'Letter grade' }
];

const emptySubjectForm: AdminUpsertSubjectInput = {
  schoolId: '',
  code: '',
  name: '',
  courseCode: '',
  credits: 3,
  gradeScale: '10',
  description: '',
  status: 'active'
};

const formatDateTime = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '-' : date.toLocaleString('vi-VN');
};

const statusChipColor = (status: AdminSubjectStatus) => {
  if (status === 'active') return 'success';
  if (status === 'draft') return 'warning';
  return 'default';
};

type MetricCardProps = {
  label: string;
  value: string | number;
  helper: string;
};

const MetricCard = ({ label, value, helper }: MetricCardProps) => (
  <Card variant="outlined" sx={{ p: 2, borderRadius: 3 }}>
    <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: 0.6 }}>
      {label}
    </Typography>
    <Typography variant="h4" fontWeight={700}>
      {value}
    </Typography>
    <Typography variant="body2" color="text.secondary">
      {helper}
    </Typography>
  </Card>
);

export default function AdminSchoolSubjectsPage() {
  const navigate = useNavigate();
  const { schoolId = '' } = useParams();
  const [subjectSearch, setSubjectSearch] = useState('');
  const [subjectStatus, setSubjectStatus] = useState<AdminSubjectStatus | 'all'>('all');
  const [gradeScale, setGradeScale] = useState<AdminSubjectGradeScale | 'all'>('all');
  const [subjectPage, setSubjectPage] = useState(0);
  const [subjectRowsPerPage, setSubjectRowsPerPage] = useState(10);
  const [subjectDialogOpen, setSubjectDialogOpen] = useState(false);
  const [subjectForm, setSubjectForm] = useState<AdminUpsertSubjectInput>(emptySubjectForm);
  const [deleteSubjectTarget, setDeleteSubjectTarget] = useState<AdminSubject | null>(null);

  const subjectFilters = useMemo(
    () => ({
      search: subjectSearch.trim() || undefined,
      status: subjectStatus,
      gradeScale
    }),
    [subjectSearch, subjectStatus, gradeScale]
  );

  const schoolQuery = useAdminSchool(schoolId);
  const subjectsQuery = useAdminSchoolSubjects(schoolId, subjectFilters);
  const upsertSubjectMutation = useUpsertAdminSubject();
  const deleteSubjectMutation = useDeleteAdminSubject();

  const school = schoolQuery.data ?? null;
  const subjects = useMemo(() => subjectsQuery.data ?? [], [subjectsQuery.data]);

  const subjectSummary = useMemo(
    () => ({
      total: subjects.length,
      active: subjects.filter((subject) => subject.status === 'active').length,
      draft: subjects.filter((subject) => subject.status === 'draft').length,
      inactive: subjects.filter((subject) => subject.status === 'inactive').length
    }),
    [subjects]
  );

  const pagedSubjects = useMemo(() => {
    const start = subjectPage * subjectRowsPerPage;
    return subjects.slice(start, start + subjectRowsPerPage);
  }, [subjects, subjectPage, subjectRowsPerPage]);

  const openCreateSubject = () => {
    if (!school) {
      notifyError('School data is not ready.');
      return;
    }

    setSubjectForm({
      ...emptySubjectForm,
      schoolId: school.id
    });
    setSubjectDialogOpen(true);
  };

  const openEditSubject = (subject: AdminSubject) => {
    setSubjectForm({
      id: subject.id,
      schoolId: subject.schoolId,
      code: subject.code,
      name: subject.name,
      courseCode: subject.courseCode,
      credits: subject.credits,
      gradeScale: subject.gradeScale,
      description: subject.description,
      status: subject.status
    });
    setSubjectDialogOpen(true);
  };

  const closeSubjectDialog = () => {
    if (upsertSubjectMutation.isPending) return;
    setSubjectDialogOpen(false);
    setSubjectForm(emptySubjectForm);
  };

  const handleSaveSubject = async () => {
    if (!subjectForm.schoolId) {
      notifyError('School is required.');
      return;
    }

    if (!subjectForm.code.trim() || !subjectForm.name.trim() || !subjectForm.courseCode.trim()) {
      notifyError('Subject code, name and course code are required.');
      return;
    }

    if (!Number.isFinite(subjectForm.credits) || subjectForm.credits < 1 || subjectForm.credits > 20) {
      notifyError('Credits must be between 1 and 20.');
      return;
    }

    try {
      await upsertSubjectMutation.mutateAsync(subjectForm);
      notifySuccess(subjectForm.id ? 'Subject updated.' : 'Subject created.');
      closeSubjectDialog();
    } catch {
      notifyError('Failed to save subject.');
    }
  };

  const handleDeleteSubject = async () => {
    if (!deleteSubjectTarget) return;

    try {
      await deleteSubjectMutation.mutateAsync({
        subjectId: deleteSubjectTarget.id,
        schoolId: deleteSubjectTarget.schoolId
      });
      notifySuccess('Subject deleted.');
      setDeleteSubjectTarget(null);
    } catch {
      notifyError('Failed to delete subject.');
    }
  };

  if (schoolQuery.isLoading) {
    return (
      <Stack alignItems="center" sx={{ py: 8 }}>
        <CircularProgress />
      </Stack>
    );
  }

  if (!school) {
    return (
      <Stack spacing={2}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/admin/finance/schools')} sx={{ alignSelf: 'flex-start' }}>
          Back to schools
        </Button>
        <Alert severity="warning">School not found.</Alert>
      </Stack>
    );
  }

  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        alignItems={{ xs: 'stretch', md: 'center' }}
        justifyContent="space-between"
        spacing={2}
      >
        <Stack spacing={1}>
          <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/admin/finance/schools')} sx={{ alignSelf: 'flex-start' }}>
            Back to schools
          </Button>
          <Box>
            <Typography variant="h3" fontWeight={700}>
              {school.shortName} Subjects
            </Typography>
            <Typography color="text.secondary">{school.name}</Typography>
          </Box>
        </Stack>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openCreateSubject}>
          Add Subject
        </Button>
      </Stack>

      <Card variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
        <Stack direction={{ xs: 'column', lg: 'row' }} spacing={2} justifyContent="space-between">
          <Stack spacing={1}>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Chip label={school.code} color="primary" variant="outlined" />
              <Chip label={school.district} variant="outlined" />
              <Chip label={school.status} color="success" variant="outlined" sx={{ textTransform: 'capitalize' }} />
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 760 }}>
              {school.description}
            </Typography>
            <Typography variant="body2">
              <strong>Address:</strong> {school.address}
            </Typography>
          </Stack>
          <Button
            component="a"
            href={school.website}
            target="_blank"
            rel="noopener noreferrer"
            variant="outlined"
            startIcon={<LanguageIcon />}
            sx={{ alignSelf: { xs: 'flex-start', lg: 'center' } }}
          >
            Website
          </Button>
        </Stack>
      </Card>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(4, 1fr)' }, gap: 2 }}>
        <MetricCard label="Visible Subjects" value={subjectSummary.total} helper="After current filters" />
        <MetricCard label="Active" value={subjectSummary.active} helper="Available for student flows" />
        <MetricCard label="Draft" value={subjectSummary.draft} helper="Needs review before publishing" />
        <MetricCard label="Inactive" value={subjectSummary.inactive} helper="Hidden from active catalog" />
      </Box>

      <Card variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
        <Stack spacing={2}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            alignItems={{ xs: 'stretch', md: 'center' }}
            justifyContent="space-between"
            spacing={1.5}
          >
            <Stack direction="row" alignItems="center" spacing={1}>
              <MenuBookOutlinedIcon color="primary" />
              <Box>
                <Typography variant="h5" fontWeight={700}>
                  Subject Catalog
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Search, filter, create, edit and delete subjects for this school.
                </Typography>
              </Box>
            </Stack>
            <Button variant="outlined" startIcon={<AddIcon />} onClick={openCreateSubject}>
              Add Subject
            </Button>
          </Stack>

          <Stack direction={{ xs: 'column', lg: 'row' }} spacing={1.5}>
            <TextField
              label="Search subjects"
              value={subjectSearch}
              onChange={(event) => {
                setSubjectSearch(event.target.value);
                setSubjectPage(0);
              }}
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
              label="Status"
              value={subjectStatus}
              onChange={(event) => {
                setSubjectStatus(event.target.value as AdminSubjectStatus | 'all');
                setSubjectPage(0);
              }}
              size="small"
              sx={{ minWidth: 180 }}
            >
              {SUBJECT_STATUS_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Grade scale"
              value={gradeScale}
              onChange={(event) => {
                setGradeScale(event.target.value as AdminSubjectGradeScale | 'all');
                setSubjectPage(0);
              }}
              size="small"
              sx={{ minWidth: 180 }}
            >
              {GRADE_SCALE_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
          </Stack>

          {subjectsQuery.isLoading && (
            <Stack alignItems="center" sx={{ py: 4 }}>
              <CircularProgress />
            </Stack>
          )}
          {subjectsQuery.isError && <Alert severity="error">Failed to load subjects.</Alert>}
          {!subjectsQuery.isLoading && subjects.length === 0 && <Alert severity="info">No subjects match this filter.</Alert>}

          {!subjectsQuery.isLoading && subjects.length > 0 && (
            <>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Subject</TableCell>
                      <TableCell>Course Code</TableCell>
                      <TableCell>Credits</TableCell>
                      <TableCell>Grade Scale</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Updated</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {pagedSubjects.map((subject) => (
                      <TableRow key={subject.id} hover>
                        <TableCell sx={{ minWidth: 320 }}>
                          <Typography variant="body2" fontWeight={700}>
                            {subject.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {subject.code} - {subject.description}
                          </Typography>
                        </TableCell>
                        <TableCell>{subject.courseCode}</TableCell>
                        <TableCell>{subject.credits}</TableCell>
                        <TableCell>{subject.gradeScale}</TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={subject.status}
                            color={statusChipColor(subject.status)}
                            sx={{ textTransform: 'capitalize' }}
                          />
                        </TableCell>
                        <TableCell>{formatDateTime(subject.updatedAt)}</TableCell>
                        <TableCell align="right">
                          <Tooltip title="Edit subject">
                            <IconButton size="small" color="primary" onClick={() => openEditSubject(subject)}>
                              <EditOutlinedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete subject">
                            <IconButton size="small" color="error" onClick={() => setDeleteSubjectTarget(subject)}>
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
                count={subjects.length}
                page={subjectPage}
                rowsPerPage={subjectRowsPerPage}
                onPageChange={(_, nextPage) => setSubjectPage(nextPage)}
                onRowsPerPageChange={(event) => {
                  setSubjectRowsPerPage(Number(event.target.value));
                  setSubjectPage(0);
                }}
                rowsPerPageOptions={[5, 10, 25]}
              />
            </>
          )}
        </Stack>
      </Card>

      <Dialog open={subjectDialogOpen} onClose={closeSubjectDialog} fullWidth maxWidth="sm">
        <DialogTitle>{subjectForm.id ? 'Edit Subject' : 'Create Subject'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <TextField label="School" value={school.name} fullWidth disabled />
            <TextField
              label="Subject Code"
              value={subjectForm.code}
              onChange={(event) => setSubjectForm((prev) => ({ ...prev, code: event.target.value }))}
              fullWidth
              autoFocus
            />
            <TextField
              label="Subject Name"
              value={subjectForm.name}
              onChange={(event) => setSubjectForm((prev) => ({ ...prev, name: event.target.value }))}
              fullWidth
            />
            <TextField
              label="Course Code"
              value={subjectForm.courseCode}
              onChange={(event) => setSubjectForm((prev) => ({ ...prev, courseCode: event.target.value }))}
              fullWidth
            />
            <TextField
              label="Credits"
              type="number"
              value={subjectForm.credits}
              onChange={(event) => setSubjectForm((prev) => ({ ...prev, credits: Number(event.target.value) }))}
              inputProps={{ min: 1, max: 20 }}
              fullWidth
            />
            <TextField
              select
              label="Grade Scale"
              value={subjectForm.gradeScale}
              onChange={(event) => setSubjectForm((prev) => ({ ...prev, gradeScale: event.target.value as AdminSubjectGradeScale }))}
              fullWidth
            >
              {GRADE_SCALE_OPTIONS.filter((option) => option.value !== 'all').map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Status"
              value={subjectForm.status}
              onChange={(event) => setSubjectForm((prev) => ({ ...prev, status: event.target.value as AdminSubjectStatus }))}
              fullWidth
            >
              {SUBJECT_STATUS_OPTIONS.filter((option) => option.value !== 'all').map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Description"
              value={subjectForm.description}
              onChange={(event) => setSubjectForm((prev) => ({ ...prev, description: event.target.value }))}
              multiline
              rows={3}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={closeSubjectDialog} disabled={upsertSubjectMutation.isPending}>
            Cancel
          </Button>
          <Button variant="contained" onClick={handleSaveSubject} disabled={upsertSubjectMutation.isPending}>
            {upsertSubjectMutation.isPending ? 'Saving...' : 'Save Subject'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={Boolean(deleteSubjectTarget)}
        onClose={() => !deleteSubjectMutation.isPending && setDeleteSubjectTarget(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Delete Subject</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            {deleteSubjectTarget ? `Delete "${deleteSubjectTarget.name}" from ${school.shortName}?` : ''}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteSubjectTarget(null)} disabled={deleteSubjectMutation.isPending}>
            Cancel
          </Button>
          <Button color="error" variant="contained" onClick={handleDeleteSubject} disabled={deleteSubjectMutation.isPending}>
            {deleteSubjectMutation.isPending ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
