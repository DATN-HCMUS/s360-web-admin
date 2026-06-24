import { useMemo, useRef, useState } from 'react';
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
  Typography,
  Tabs,
  Tab
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import LanguageIcon from '@mui/icons-material/Language';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import SearchIcon from '@mui/icons-material/Search';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import { notifyError, notifySuccess } from 'utils/notification';
import {
  useAdminSchool,
  useAdminSchoolSubjects,
  useDeleteAdminSubject,
  useUpsertAdminSubject,
  useAdminSchoolTrainingPrograms,
  useUpsertAdminTrainingProgram,
  useDeleteAdminTrainingProgram,
  useBulkImportSubjects,
  useBulkImportTrainingPrograms
} from '../hooks/useSchools';
import { adminSchoolsApi } from '../api/adminSchoolsApi';
import type {
  AdminSubject,
  AdminSubjectGradeScale,
  AdminSubjectStatus,
  AdminUpsertSubjectInput,
  AdminBulkImportSubjectInput,
  AdminTrainingProgram,
  AdminTrainingProgramStatus,
  AdminUpsertTrainingProgramInput,
  AdminBulkImportTrainingProgramInput
} from '../model/types';

const SUBJECT_STATUS_OPTIONS: Array<{ value: AdminSubjectStatus | 'all'; label: string }> = [
  { value: 'all', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' }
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

const PROGRAM_STATUS_OPTIONS: Array<{ value: AdminTrainingProgramStatus | 'all'; label: string }> = [
  { value: 'all', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' }
];

const emptyTrainingProgramForm: AdminUpsertTrainingProgramInput = {
  schoolId: '',
  code: '',
  name: '',
  description: '',
  status: 'active'
};

type SubjectImportPreviewRow = AdminBulkImportSubjectInput & {
  id: string;
};

type TrainingProgramImportPreviewRow = AdminBulkImportTrainingProgramInput & {
  id: string;
};

const formatDateTime = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '-' : date.toLocaleString('vi-VN');
};

const statusChipColor = (status: AdminSubjectStatus) => {
  if (status === 'active') return 'success';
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
  const [activeTab, setActiveTab] = useState<'subjects' | 'training-programs'>('subjects');

  // Subjects States
  const [subjectSearch, setSubjectSearch] = useState('');
  const [subjectStatus, setSubjectStatus] = useState<AdminSubjectStatus | 'all'>('all');
  const [gradeScale, setGradeScale] = useState<AdminSubjectGradeScale | 'all'>('all');
  const [subjectPage, setSubjectPage] = useState(0);
  const [subjectRowsPerPage, setSubjectRowsPerPage] = useState(10);
  const [subjectDialogOpen, setSubjectDialogOpen] = useState(false);
  const [subjectForm, setSubjectForm] = useState<AdminUpsertSubjectInput>(emptySubjectForm);
  const [deleteSubjectTarget, setDeleteSubjectTarget] = useState<AdminSubject | null>(null);
  const [subjectImportPreviewOpen, setSubjectImportPreviewOpen] = useState(false);
  const [subjectImportRows, setSubjectImportRows] = useState<SubjectImportPreviewRow[]>([]);
  const [subjectImportFileName, setSubjectImportFileName] = useState('');

  // Training Programs States
  const [trainingProgramSearch, setTrainingProgramSearch] = useState('');
  const [trainingProgramStatus, setTrainingProgramStatus] = useState<AdminTrainingProgramStatus | 'all'>('all');
  const [trainingProgramPage, setTrainingProgramPage] = useState(0);
  const [trainingProgramRowsPerPage, setTrainingProgramRowsPerPage] = useState(10);
  const [trainingProgramDialogOpen, setTrainingProgramDialogOpen] = useState(false);
  const [trainingProgramForm, setTrainingProgramForm] = useState<AdminUpsertTrainingProgramInput>(emptyTrainingProgramForm);
  const [deleteTrainingProgramTarget, setDeleteTrainingProgramTarget] = useState<AdminTrainingProgram | null>(null);
  const [programImportPreviewOpen, setProgramImportPreviewOpen] = useState(false);
  const [programImportRows, setProgramImportRows] = useState<TrainingProgramImportPreviewRow[]>([]);
  const [programImportFileName, setProgramImportFileName] = useState('');

  const fileInputSubjectRef = useRef<HTMLInputElement>(null);
  const fileInputProgramRef = useRef<HTMLInputElement>(null);

  const subjectFilters = useMemo(
    () => ({
      search: subjectSearch.trim() || undefined,
      status: subjectStatus,
      gradeScale
    }),
    [subjectSearch, subjectStatus, gradeScale]
  );

  const trainingProgramFilters = useMemo(
    () => ({
      search: trainingProgramSearch.trim() || undefined,
      status: trainingProgramStatus
    }),
    [trainingProgramSearch, trainingProgramStatus]
  );

  const schoolQuery = useAdminSchool(schoolId);
  const subjectsQuery = useAdminSchoolSubjects(schoolId, subjectFilters);
  const trainingProgramsQuery = useAdminSchoolTrainingPrograms(schoolId, trainingProgramFilters);

  const upsertSubjectMutation = useUpsertAdminSubject();
  const deleteSubjectMutation = useDeleteAdminSubject();
  const upsertTrainingProgramMutation = useUpsertAdminTrainingProgram();
  const deleteTrainingProgramMutation = useDeleteAdminTrainingProgram();
  const bulkImportSubjectsMutation = useBulkImportSubjects();
  const bulkImportTrainingProgramsMutation = useBulkImportTrainingPrograms();

  const school = schoolQuery.data ?? null;
  const subjects = useMemo(() => subjectsQuery.data ?? [], [subjectsQuery.data]);
  const trainingPrograms = useMemo(() => trainingProgramsQuery.data ?? [], [trainingProgramsQuery.data]);

  const subjectSummary = useMemo(
    () => ({
      total: subjects.length,
      active: subjects.filter((subject) => subject.status === 'active').length,
      inactive: subjects.filter((subject) => subject.status === 'inactive').length
    }),
    [subjects]
  );

  const trainingProgramSummary = useMemo(
    () => ({
      total: trainingPrograms.length,
      active: trainingPrograms.filter((prog) => prog.status === 'active').length,
      inactive: trainingPrograms.filter((prog) => prog.status === 'inactive').length
    }),
    [trainingPrograms]
  );

  const pagedSubjects = useMemo(() => {
    const start = subjectPage * subjectRowsPerPage;
    return subjects.slice(start, start + subjectRowsPerPage);
  }, [subjects, subjectPage, subjectRowsPerPage]);

  const pagedTrainingPrograms = useMemo(() => {
    const start = trainingProgramPage * trainingProgramRowsPerPage;
    return trainingPrograms.slice(start, start + trainingProgramRowsPerPage);
  }, [trainingPrograms, trainingProgramPage, trainingProgramRowsPerPage]);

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

  const openCreateTrainingProgram = () => {
    if (!school) {
      notifyError('School data is not ready.');
      return;
    }

    setTrainingProgramForm({
      ...emptyTrainingProgramForm,
      schoolId: school.id
    });
    setTrainingProgramDialogOpen(true);
  };

  const openEditTrainingProgram = (prog: AdminTrainingProgram) => {
    setTrainingProgramForm({
      id: prog.id,
      schoolId: prog.schoolId,
      code: prog.code,
      name: prog.name,
      description: prog.description,
      status: prog.status
    });
    setTrainingProgramDialogOpen(true);
  };

  const closeTrainingProgramDialog = () => {
    if (upsertTrainingProgramMutation.isPending) return;
    setTrainingProgramDialogOpen(false);
    setTrainingProgramForm(emptyTrainingProgramForm);
  };

  const handleSaveTrainingProgram = async () => {
    if (!trainingProgramForm.schoolId) {
      notifyError('School is required.');
      return;
    }

    if (!trainingProgramForm.code.trim() || !trainingProgramForm.name.trim()) {
      notifyError('Program code and name are required.');
      return;
    }

    try {
      await upsertTrainingProgramMutation.mutateAsync(trainingProgramForm);
      notifySuccess(trainingProgramForm.id ? 'Training program updated.' : 'Training program created.');
      closeTrainingProgramDialog();
    } catch {
      notifyError('Failed to save training program.');
    }
  };

  const handleDeleteTrainingProgram = async () => {
    if (!deleteTrainingProgramTarget) return;

    try {
      await deleteTrainingProgramMutation.mutateAsync({
        programId: deleteTrainingProgramTarget.id,
        schoolId: deleteTrainingProgramTarget.schoolId
      });
      notifySuccess('Training program deleted.');
      setDeleteTrainingProgramTarget(null);
    } catch {
      notifyError('Failed to delete training program.');
    }
  };

  const parseCsvText = (text: string): string[][] => {
    const lines = text.split(/\r?\n/);
    const result: string[][] = [];
    for (let line of lines) {
      line = line.trim();
      if (!line) continue;

      const row: string[] = [];
      let insideQuote = false;
      let entry = '';
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
          insideQuote = !insideQuote;
        } else if (char === ',' && !insideQuote) {
          row.push(entry.trim());
          entry = '';
        } else {
          entry += char;
        }
      }
      row.push(entry.trim());
      result.push(row);
    }
    return result;
  };

  const getErrorMessage = (error: unknown, fallback: string) => {
    if (error && typeof error === 'object' && 'response' in error) {
      const response = (error as { response?: { data?: { message?: string } } }).response;
      return response?.data?.message || fallback;
    }
    return fallback;
  };

  const normalizeImportStatus = (value?: string) => (value?.toLowerCase() === 'inactive' ? 'Inactive' : 'Active');

  const normalizeImportGradeScale = (value?: string) => {
    if (value === '4.0' || value === '4') return '4';
    if (value === 'letter') return 'letter';
    return '10';
  };

  const closeSubjectImportPreview = () => {
    if (bulkImportSubjectsMutation.isPending) return;
    setSubjectImportPreviewOpen(false);
    setSubjectImportRows([]);
    setSubjectImportFileName('');
  };

  const closeProgramImportPreview = () => {
    if (bulkImportTrainingProgramsMutation.isPending) return;
    setProgramImportPreviewOpen(false);
    setProgramImportRows([]);
    setProgramImportFileName('');
  };

  const validateSubjectImportRows = () => {
    if (subjectImportRows.length === 0) return 'No subjects to import.';
    const invalidRow = subjectImportRows.find(
      (row) =>
        !row.subject_code.trim() ||
        !row.subject_name.trim() ||
        !row.course_code.trim() ||
        !Number.isFinite(row.credits) ||
        row.credits < 1 ||
        row.credits > 20 ||
        !row.grade_scale.trim() ||
        !row.status.trim()
    );
    return invalidRow ? 'Please complete subject code, name, course code, credits, grade scale and status for all rows.' : null;
  };

  const validateProgramImportRows = () => {
    if (programImportRows.length === 0) return 'No training programs to import.';
    const invalidRow = programImportRows.find((row) => !row.program_code.trim() || !row.program_name.trim() || !row.status.trim());
    return invalidRow ? 'Please complete program code, program name and status for all rows.' : null;
  };

  const handleImportSubjectFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !school) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      const text = e.target?.result as string;
      if (!text) return;

      try {
        const rows = parseCsvText(text);
        if (rows.length <= 1) {
          notifyError('File is empty or contains only header');
          return;
        }

        const header = rows[0].map((h) => h.toLowerCase().trim());
        const codeIndex = header.indexOf('subject_code');
        const nameIndex = header.indexOf('subject_name');
        const courseCodeIndex = header.indexOf('course_code');
        const creditsIndex = header.indexOf('credits');
        const gradeScaleIndex = header.indexOf('grade_scale');
        const statusIndex = header.indexOf('status');
        const descriptionIndex = header.indexOf('description');

        if (codeIndex === -1 || nameIndex === -1) {
          notifyError('Invalid template. Headers "subject_code" and "subject_name" are required.');
          return;
        }

        const subjects: SubjectImportPreviewRow[] = [];
        for (let i = 1; i < rows.length; i++) {
          const row = rows[i];
          if (row.length < 2) continue;

          const subject_code = row[codeIndex] || '';
          const subject_name = row[nameIndex] || '';

          const course_code = courseCodeIndex !== -1 ? row[courseCodeIndex] : subject_code;
          const credits = creditsIndex !== -1 ? parseInt(row[creditsIndex], 10) || 3 : 3;
          const grade_scale = normalizeImportGradeScale(gradeScaleIndex !== -1 ? row[gradeScaleIndex] : undefined);
          const status = normalizeImportStatus(statusIndex !== -1 ? row[statusIndex] : undefined);
          const description = descriptionIndex !== -1 ? row[descriptionIndex] || '' : '';

          subjects.push({
            id: `${Date.now()}-${i}`,
            subject_code,
            subject_name,
            course_code,
            credits,
            grade_scale,
            status,
            description
          });
        }

        if (subjects.length === 0) {
          notifyError('No valid subjects found to import');
          return;
        }

        setSubjectImportRows(subjects);
        setSubjectImportFileName(file.name);
        setSubjectImportPreviewOpen(true);
        if (fileInputSubjectRef.current) fileInputSubjectRef.current.value = '';
      } catch (error: unknown) {
        notifyError(getErrorMessage(error, 'Failed to import subjects.'));
      }
    };
    reader.readAsText(file);
  };

  const handleImportProgramFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !school) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      const text = e.target?.result as string;
      if (!text) return;

      try {
        const rows = parseCsvText(text);
        if (rows.length <= 1) {
          notifyError('File is empty or contains only header');
          return;
        }

        const header = rows[0].map((h) => h.toLowerCase().trim());
        const codeIndex = header.indexOf('program_code');
        const nameIndex = header.indexOf('program_name');
        const descriptionIndex = header.indexOf('description');
        const statusIndex = header.indexOf('status');

        if (codeIndex === -1 || nameIndex === -1) {
          notifyError('Invalid template. Headers "program_code" and "program_name" are required.');
          return;
        }

        const programs: TrainingProgramImportPreviewRow[] = [];
        for (let i = 1; i < rows.length; i++) {
          const row = rows[i];
          if (row.length < 2) continue;

          const program_code = row[codeIndex] || '';
          const program_name = row[nameIndex] || '';

          const description = descriptionIndex !== -1 ? row[descriptionIndex] : '';
          const status = normalizeImportStatus(statusIndex !== -1 ? row[statusIndex] : undefined);

          programs.push({
            id: `${Date.now()}-${i}`,
            program_code,
            program_name,
            description,
            status
          });
        }

        if (programs.length === 0) {
          notifyError('No valid training programs found to import');
          return;
        }

        setProgramImportRows(programs);
        setProgramImportFileName(file.name);
        setProgramImportPreviewOpen(true);
        if (fileInputProgramRef.current) fileInputProgramRef.current.value = '';
      } catch (error: unknown) {
        notifyError(getErrorMessage(error, 'Failed to import training programs.'));
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmSubjectImport = async () => {
    if (!school) return;

    const validationError = validateSubjectImportRows();
    if (validationError) {
      notifyError(validationError);
      return;
    }

    try {
      const subjects = subjectImportRows.map((row) => ({
        subject_code: row.subject_code,
        subject_name: row.subject_name,
        course_code: row.course_code,
        credits: row.credits,
        grade_scale: row.grade_scale,
        status: row.status,
        description: row.description
      }));
      await bulkImportSubjectsMutation.mutateAsync({ schoolId: school.id, subjects });
      notifySuccess('Subjects imported successfully.');
      closeSubjectImportPreview();
    } catch (error: unknown) {
      notifyError(getErrorMessage(error, 'Failed to import subjects.'));
    }
  };

  const handleConfirmProgramImport = async () => {
    if (!school) return;

    const validationError = validateProgramImportRows();
    if (validationError) {
      notifyError(validationError);
      return;
    }

    try {
      const programs = programImportRows.map((row) => ({
        program_code: row.program_code,
        program_name: row.program_name,
        description: row.description,
        status: row.status
      }));
      await bulkImportTrainingProgramsMutation.mutateAsync({ schoolId: school.id, programs });
      notifySuccess('Training programs imported successfully.');
      closeProgramImportPreview();
    } catch (error: unknown) {
      notifyError(getErrorMessage(error, 'Failed to import training programs.'));
    }
  };

  const handleDownloadSubjectTemplate = async () => {
    try {
      await adminSchoolsApi.downloadSubjectTemplate();
      notifySuccess('Subject template downloaded.');
    } catch {
      notifyError('Failed to download template.');
    }
  };

  const handleDownloadProgramTemplate = async () => {
    try {
      await adminSchoolsApi.downloadTrainingProgramTemplate();
      notifySuccess('Training program template downloaded.');
    } catch {
      notifyError('Failed to download template.');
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
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/admin/schools')} sx={{ alignSelf: 'flex-start' }}>
          Back to schools
        </Button>
        <Alert severity="warning">School not found.</Alert>
      </Stack>
    );
  }

  return (
    <Stack spacing={3}>
      {/* Hidden File Inputs for Bulk Import */}
      <input type="file" ref={fileInputSubjectRef} style={{ display: 'none' }} accept=".txt,.csv" onChange={handleImportSubjectFile} />
      <input type="file" ref={fileInputProgramRef} style={{ display: 'none' }} accept=".txt,.csv" onChange={handleImportProgramFile} />

      <Stack
        direction={{ xs: 'column', md: 'row' }}
        alignItems={{ xs: 'stretch', md: 'center' }}
        justifyContent="space-between"
        spacing={2}
      >
        <Stack spacing={1}>
          <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/admin/schools')} sx={{ alignSelf: 'flex-start' }}>
            Back to schools
          </Button>
          <Box>
            <Typography variant="h3" fontWeight={700}>
              {school.shortName} Workspace
            </Typography>
            <Typography color="text.secondary">{school.name}</Typography>
          </Box>
        </Stack>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={activeTab === 'subjects' ? openCreateSubject : openCreateTrainingProgram}
        >
          {activeTab === 'subjects' ? 'Add Subject' : 'Add Training Program'}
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

      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={activeTab} onChange={(_, val) => setActiveTab(val)}>
          <Tab label="Subjects" value="subjects" />
          <Tab label="Training Programs" value="training-programs" />
        </Tabs>
      </Box>

      {activeTab === 'subjects' ? (
        <>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 2 }}>
            <MetricCard label="Visible Subjects" value={subjectSummary.total} helper="After current filters" />
            <MetricCard label="Active" value={subjectSummary.active} helper="Available for student flows" />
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
                <Stack direction="row" spacing={1}>
                  <Button
                    variant="outlined"
                    startIcon={<CloudUploadIcon />}
                    onClick={() => fileInputSubjectRef.current?.click()}
                    disabled={bulkImportSubjectsMutation.isPending}
                  >
                    {bulkImportSubjectsMutation.isPending ? 'Importing...' : 'Bulk Import'}
                  </Button>
                  <Button variant="outlined" onClick={handleDownloadSubjectTemplate}>
                    Download Template
                  </Button>
                  <Button variant="contained" startIcon={<AddIcon />} onClick={openCreateSubject}>
                    Add Subject
                  </Button>
                </Stack>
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
        </>
      ) : (
        <>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 2 }}>
            <MetricCard label="Visible Programs" value={trainingProgramSummary.total} helper="After current filters" />
            <MetricCard label="Active" value={trainingProgramSummary.active} helper="Available for training structure" />
            <MetricCard label="Inactive" value={trainingProgramSummary.inactive} helper="Hidden from program catalog" />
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
                  <SchoolOutlinedIcon color="primary" />
                  <Box>
                    <Typography variant="h5" fontWeight={700}>
                      Training Program Catalog
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Search, filter, create, edit and delete training programs for this school.
                    </Typography>
                  </Box>
                </Stack>
                <Stack direction="row" spacing={1}>
                  <Button
                    variant="outlined"
                    startIcon={<CloudUploadIcon />}
                    onClick={() => fileInputProgramRef.current?.click()}
                    disabled={bulkImportTrainingProgramsMutation.isPending}
                  >
                    {bulkImportTrainingProgramsMutation.isPending ? 'Importing...' : 'Bulk Import'}
                  </Button>
                  <Button variant="outlined" onClick={handleDownloadProgramTemplate}>
                    Download Template
                  </Button>
                  <Button variant="contained" startIcon={<AddIcon />} onClick={openCreateTrainingProgram}>
                    Add Program
                  </Button>
                </Stack>
              </Stack>

              <Stack direction={{ xs: 'column', lg: 'row' }} spacing={1.5}>
                <TextField
                  label="Search training programs"
                  value={trainingProgramSearch}
                  onChange={(event) => {
                    setTrainingProgramSearch(event.target.value);
                    setTrainingProgramPage(0);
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
                  value={trainingProgramStatus}
                  onChange={(event) => {
                    setTrainingProgramStatus(event.target.value as AdminTrainingProgramStatus | 'all');
                    setTrainingProgramPage(0);
                  }}
                  size="small"
                  sx={{ minWidth: 180 }}
                >
                  {PROGRAM_STATUS_OPTIONS.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Stack>

              {trainingProgramsQuery.isLoading && (
                <Stack alignItems="center" sx={{ py: 4 }}>
                  <CircularProgress />
                </Stack>
              )}
              {trainingProgramsQuery.isError && <Alert severity="error">Failed to load training programs.</Alert>}
              {!trainingProgramsQuery.isLoading && trainingPrograms.length === 0 && (
                <Alert severity="info">No training programs match this filter.</Alert>
              )}

              {!trainingProgramsQuery.isLoading && trainingPrograms.length > 0 && (
                <>
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Program Code</TableCell>
                          <TableCell>Program Name</TableCell>
                          <TableCell>Description</TableCell>
                          <TableCell>Status</TableCell>
                          <TableCell>Updated</TableCell>
                          <TableCell align="right">Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {pagedTrainingPrograms.map((prog) => (
                          <TableRow key={prog.id} hover>
                            <TableCell>{prog.code}</TableCell>
                            <TableCell sx={{ minWidth: 240 }}>
                              <Typography variant="body2" fontWeight={700}>
                                {prog.name}
                              </Typography>
                            </TableCell>
                            <TableCell>{prog.description}</TableCell>
                            <TableCell>
                              <Chip
                                size="small"
                                label={prog.status}
                                color={statusChipColor(prog.status)}
                                sx={{ textTransform: 'capitalize' }}
                              />
                            </TableCell>
                            <TableCell>{formatDateTime(prog.updatedAt)}</TableCell>
                            <TableCell align="right">
                              <Tooltip title="Edit training program">
                                <IconButton size="small" color="primary" onClick={() => openEditTrainingProgram(prog)}>
                                  <EditOutlinedIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Delete training program">
                                <IconButton size="small" color="error" onClick={() => setDeleteTrainingProgramTarget(prog)}>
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
                    count={trainingPrograms.length}
                    page={trainingProgramPage}
                    rowsPerPage={trainingProgramRowsPerPage}
                    onPageChange={(_, nextPage) => setTrainingProgramPage(nextPage)}
                    onRowsPerPageChange={(event) => {
                      setTrainingProgramRowsPerPage(Number(event.target.value));
                      setTrainingProgramPage(0);
                    }}
                    rowsPerPageOptions={[5, 10, 25]}
                  />
                </>
              )}
            </Stack>
          </Card>
        </>
      )}

      {/* Subject Bulk Import Preview Dialog */}
      <Dialog open={subjectImportPreviewOpen} onClose={closeSubjectImportPreview} fullWidth maxWidth="lg">
        <DialogTitle>Review Subjects Import</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Alert severity="info">
              Review and edit {subjectImportRows.length} subjects from {subjectImportFileName || 'selected file'} before importing.
            </Alert>
            <TableContainer sx={{ maxHeight: 520 }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell>Subject Code</TableCell>
                    <TableCell>Subject Name</TableCell>
                    <TableCell>Course Code</TableCell>
                    <TableCell>Credits</TableCell>
                    <TableCell>Grade Scale</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {subjectImportRows.map((row) => (
                    <TableRow key={row.id} hover>
                      <TableCell sx={{ minWidth: 150 }}>
                        <TextField
                          value={row.subject_code}
                          onChange={(event) =>
                            setSubjectImportRows((prev) =>
                              prev.map((item) => (item.id === row.id ? { ...item, subject_code: event.target.value } : item))
                            )
                          }
                          size="small"
                          fullWidth
                          error={!row.subject_code.trim()}
                        />
                      </TableCell>
                      <TableCell sx={{ minWidth: 220 }}>
                        <TextField
                          value={row.subject_name}
                          onChange={(event) =>
                            setSubjectImportRows((prev) =>
                              prev.map((item) => (item.id === row.id ? { ...item, subject_name: event.target.value } : item))
                            )
                          }
                          size="small"
                          fullWidth
                          error={!row.subject_name.trim()}
                        />
                      </TableCell>
                      <TableCell sx={{ minWidth: 150 }}>
                        <TextField
                          value={row.course_code}
                          onChange={(event) =>
                            setSubjectImportRows((prev) =>
                              prev.map((item) => (item.id === row.id ? { ...item, course_code: event.target.value } : item))
                            )
                          }
                          size="small"
                          fullWidth
                          error={!row.course_code.trim()}
                        />
                      </TableCell>
                      <TableCell sx={{ width: 110 }}>
                        <TextField
                          type="number"
                          value={row.credits}
                          onChange={(event) =>
                            setSubjectImportRows((prev) =>
                              prev.map((item) => (item.id === row.id ? { ...item, credits: Number(event.target.value) } : item))
                            )
                          }
                          size="small"
                          inputProps={{ min: 1, max: 20 }}
                          error={!Number.isFinite(row.credits) || row.credits < 1 || row.credits > 20}
                        />
                      </TableCell>
                      <TableCell sx={{ minWidth: 140 }}>
                        <TextField
                          select
                          value={row.grade_scale}
                          onChange={(event) =>
                            setSubjectImportRows((prev) =>
                              prev.map((item) => (item.id === row.id ? { ...item, grade_scale: event.target.value } : item))
                            )
                          }
                          size="small"
                          fullWidth
                          error={!row.grade_scale.trim()}
                        >
                          {GRADE_SCALE_OPTIONS.filter((option) => option.value !== 'all').map((option) => (
                            <MenuItem key={option.value} value={option.value === '4.0' ? '4' : option.value}>
                              {option.label}
                            </MenuItem>
                          ))}
                        </TextField>
                      </TableCell>
                      <TableCell sx={{ minWidth: 130 }}>
                        <TextField
                          select
                          value={row.status}
                          onChange={(event) =>
                            setSubjectImportRows((prev) =>
                              prev.map((item) => (item.id === row.id ? { ...item, status: event.target.value } : item))
                            )
                          }
                          size="small"
                          fullWidth
                          error={!row.status.trim()}
                        >
                          <MenuItem value="Active">Active</MenuItem>
                          <MenuItem value="Inactive">Inactive</MenuItem>
                        </TextField>
                      </TableCell>
                      <TableCell sx={{ minWidth: 220 }}>
                        <TextField
                          value={row.description}
                          onChange={(event) =>
                            setSubjectImportRows((prev) =>
                              prev.map((item) => (item.id === row.id ? { ...item, description: event.target.value } : item))
                            )
                          }
                          size="small"
                          fullWidth
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Tooltip title="Remove row">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => setSubjectImportRows((prev) => prev.filter((item) => item.id !== row.id))}
                          >
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={closeSubjectImportPreview} disabled={bulkImportSubjectsMutation.isPending}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleConfirmSubjectImport}
            disabled={bulkImportSubjectsMutation.isPending || subjectImportRows.length === 0}
          >
            {bulkImportSubjectsMutation.isPending ? 'Importing...' : 'Import Subjects'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Training Program Bulk Import Preview Dialog */}
      <Dialog open={programImportPreviewOpen} onClose={closeProgramImportPreview} fullWidth maxWidth="md">
        <DialogTitle>Review Training Programs Import</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Alert severity="info">
              Review and edit {programImportRows.length} training programs from {programImportFileName || 'selected file'} before importing.
            </Alert>
            <TableContainer sx={{ maxHeight: 520 }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell>Program Code</TableCell>
                    <TableCell>Program Name</TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {programImportRows.map((row) => (
                    <TableRow key={row.id} hover>
                      <TableCell sx={{ minWidth: 160 }}>
                        <TextField
                          value={row.program_code}
                          onChange={(event) =>
                            setProgramImportRows((prev) =>
                              prev.map((item) => (item.id === row.id ? { ...item, program_code: event.target.value } : item))
                            )
                          }
                          size="small"
                          fullWidth
                          error={!row.program_code.trim()}
                        />
                      </TableCell>
                      <TableCell sx={{ minWidth: 240 }}>
                        <TextField
                          value={row.program_name}
                          onChange={(event) =>
                            setProgramImportRows((prev) =>
                              prev.map((item) => (item.id === row.id ? { ...item, program_name: event.target.value } : item))
                            )
                          }
                          size="small"
                          fullWidth
                          error={!row.program_name.trim()}
                        />
                      </TableCell>
                      <TableCell sx={{ minWidth: 260 }}>
                        <TextField
                          value={row.description}
                          onChange={(event) =>
                            setProgramImportRows((prev) =>
                              prev.map((item) => (item.id === row.id ? { ...item, description: event.target.value } : item))
                            )
                          }
                          size="small"
                          fullWidth
                        />
                      </TableCell>
                      <TableCell sx={{ minWidth: 130 }}>
                        <TextField
                          select
                          value={row.status}
                          onChange={(event) =>
                            setProgramImportRows((prev) =>
                              prev.map((item) => (item.id === row.id ? { ...item, status: event.target.value } : item))
                            )
                          }
                          size="small"
                          fullWidth
                          error={!row.status.trim()}
                        >
                          <MenuItem value="Active">Active</MenuItem>
                          <MenuItem value="Inactive">Inactive</MenuItem>
                        </TextField>
                      </TableCell>
                      <TableCell align="right">
                        <Tooltip title="Remove row">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => setProgramImportRows((prev) => prev.filter((item) => item.id !== row.id))}
                          >
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={closeProgramImportPreview} disabled={bulkImportTrainingProgramsMutation.isPending}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleConfirmProgramImport}
            disabled={bulkImportTrainingProgramsMutation.isPending || programImportRows.length === 0}
          >
            {bulkImportTrainingProgramsMutation.isPending ? 'Importing...' : 'Import Programs'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Subject Create/Edit Dialog */}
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

      {/* Subject Delete Confirm Dialog */}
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

      {/* Training Program Create/Edit Dialog */}
      <Dialog open={trainingProgramDialogOpen} onClose={closeTrainingProgramDialog} fullWidth maxWidth="sm">
        <DialogTitle>{trainingProgramForm.id ? 'Edit Training Program' : 'Create Training Program'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <TextField label="School" value={school.name} fullWidth disabled />
            <TextField
              label="Program Code"
              value={trainingProgramForm.code}
              onChange={(event) => setTrainingProgramForm((prev) => ({ ...prev, code: event.target.value }))}
              fullWidth
              autoFocus
            />
            <TextField
              label="Program Name"
              value={trainingProgramForm.name}
              onChange={(event) => setTrainingProgramForm((prev) => ({ ...prev, name: event.target.value }))}
              fullWidth
            />
            <TextField
              select
              label="Status"
              value={trainingProgramForm.status}
              onChange={(event) =>
                setTrainingProgramForm((prev) => ({ ...prev, status: event.target.value as AdminTrainingProgramStatus }))
              }
              fullWidth
            >
              {PROGRAM_STATUS_OPTIONS.filter((option) => option.value !== 'all').map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Description"
              value={trainingProgramForm.description}
              onChange={(event) => setTrainingProgramForm((prev) => ({ ...prev, description: event.target.value }))}
              multiline
              rows={3}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={closeTrainingProgramDialog} disabled={upsertTrainingProgramMutation.isPending}>
            Cancel
          </Button>
          <Button variant="contained" onClick={handleSaveTrainingProgram} disabled={upsertTrainingProgramMutation.isPending}>
            {upsertTrainingProgramMutation.isPending ? 'Saving...' : 'Save Program'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Training Program Delete Confirm Dialog */}
      <Dialog
        open={Boolean(deleteTrainingProgramTarget)}
        onClose={() => !deleteTrainingProgramMutation.isPending && setDeleteTrainingProgramTarget(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Delete Training Program</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            {deleteTrainingProgramTarget ? `Delete "${deleteTrainingProgramTarget.name}" from ${school.shortName}?` : ''}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTrainingProgramTarget(null)} disabled={deleteTrainingProgramMutation.isPending}>
            Cancel
          </Button>
          <Button
            color="error"
            variant="contained"
            onClick={handleDeleteTrainingProgram}
            disabled={deleteTrainingProgramMutation.isPending}
          >
            {deleteTrainingProgramMutation.isPending ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
