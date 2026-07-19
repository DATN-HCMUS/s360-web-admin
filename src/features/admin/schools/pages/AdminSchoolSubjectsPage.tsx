import { Fragment, useMemo, useRef, useState } from 'react';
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
  { value: 'all', label: 'Tất cả trạng thái' },
  { value: 'active', label: 'Đang hoạt động' },
  { value: 'inactive', label: 'Ngừng hoạt động' }
];

const GRADE_SCALE_OPTIONS: Array<{ value: AdminSubjectGradeScale | 'all'; label: string }> = [
  { value: 'all', label: 'Tất cả thang điểm' },
  { value: '10', label: 'Thang 10' },
  { value: '4.0', label: 'Thang 4.0' },
  { value: 'letter', label: 'Điểm chữ' }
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
  { value: 'all', label: 'Tất cả trạng thái' },
  { value: 'active', label: 'Đang hoạt động' },
  { value: 'inactive', label: 'Ngừng hoạt động' }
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
  duplicateReasons?: string[];
};

type TrainingProgramImportPreviewRow = AdminBulkImportTrainingProgramInput & {
  id: string;
  duplicateReasons?: string[];
};

const formatDateTime = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '-' : date.toLocaleString('vi-VN');
};

const statusChipColor = (status: AdminSubjectStatus) => {
  if (status === 'active') return 'success';
  return 'default';
};

const getStatusLabel = (status: string) => {
  if (status.toLowerCase() === 'active') return 'Đang hoạt động';
  if (status.toLowerCase() === 'inactive') return 'Ngừng hoạt động';
  return status;
};

const normalizeDuplicateKey = (value: string | null | undefined) => value?.trim().toLowerCase() ?? '';

const countByKey = <T,>(rows: T[], getKey: (row: T) => string) => {
  const counts = new Map<string, number>();
  rows.forEach((row) => {
    const key = normalizeDuplicateKey(getKey(row));
    if (!key) return;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  });
  return counts;
};

const hasDuplicateReason = (reasons: string[] | undefined, searchTerm: string) =>
  Boolean(reasons?.some((reason) => reason.toLowerCase().includes(searchTerm.toLowerCase())));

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
  const [subjectImportExistingRows, setSubjectImportExistingRows] = useState<AdminSubject[]>([]);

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
  const [programImportExistingRows, setProgramImportExistingRows] = useState<AdminTrainingProgram[]>([]);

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

  const subjectImportDuplicateCount = useMemo(
    () => subjectImportRows.filter((row) => row.duplicateReasons?.length).length,
    [subjectImportRows]
  );

  const programImportDuplicateCount = useMemo(
    () => programImportRows.filter((row) => row.duplicateReasons?.length).length,
    [programImportRows]
  );

  const applySubjectDuplicateWarnings = (rows: SubjectImportPreviewRow[], existingRows = subjectImportExistingRows) => {
    const fileSubjectCodeCounts = countByKey(rows, (row) => row.subject_code);
    const fileCourseCodeCounts = countByKey(rows, (row) => row.course_code);
    const existingSubjectCodes = new Set(existingRows.map((subject) => normalizeDuplicateKey(subject.code)).filter(Boolean));
    const existingCourseCodes = new Set(existingRows.map((subject) => normalizeDuplicateKey(subject.courseCode)).filter(Boolean));

    return rows.map((row) => {
      const reasons: string[] = [];
      const subjectCode = normalizeDuplicateKey(row.subject_code);
      const courseCode = normalizeDuplicateKey(row.course_code);

      if (subjectCode && (fileSubjectCodeCounts.get(subjectCode) ?? 0) > 1) {
        reasons.push('Trùng mã môn trong file');
      }
      if (courseCode && (fileCourseCodeCounts.get(courseCode) ?? 0) > 1) {
        reasons.push('Trùng mã học phần trong file');
      }
      if (subjectCode && existingSubjectCodes.has(subjectCode)) {
        reasons.push('Mã môn đã tồn tại trong trường');
      }
      if (courseCode && existingCourseCodes.has(courseCode)) {
        reasons.push('Mã học phần đã tồn tại trong trường');
      }

      return { ...row, duplicateReasons: reasons };
    });
  };

  const applyProgramDuplicateWarnings = (rows: TrainingProgramImportPreviewRow[], existingRows = programImportExistingRows) => {
    const fileProgramCodeCounts = countByKey(rows, (row) => row.program_code);
    const existingProgramCodes = new Set(existingRows.map((program) => normalizeDuplicateKey(program.code)).filter(Boolean));

    return rows.map((row) => {
      const reasons: string[] = [];
      const programCode = normalizeDuplicateKey(row.program_code);

      if (programCode && (fileProgramCodeCounts.get(programCode) ?? 0) > 1) {
        reasons.push('Trùng mã chương trình trong file');
      }
      if (programCode && existingProgramCodes.has(programCode)) {
        reasons.push('Mã chương trình đã tồn tại trong trường');
      }

      return { ...row, duplicateReasons: reasons };
    });
  };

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
      notifyError('Dữ liệu trường chưa sẵn sàng.');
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
      notifyError('Trường là bắt buộc.');
      return;
    }

    if (!subjectForm.code.trim() || !subjectForm.name.trim() || !subjectForm.courseCode.trim()) {
      notifyError('Mã môn, tên môn và mã học phần là bắt buộc.');
      return;
    }

    if (!Number.isFinite(subjectForm.credits) || subjectForm.credits < 1 || subjectForm.credits > 20) {
      notifyError('Số tín chỉ phải từ 1 đến 20.');
      return;
    }

    try {
      await upsertSubjectMutation.mutateAsync(subjectForm);
      notifySuccess(subjectForm.id ? 'Đã cập nhật môn học.' : 'Đã tạo môn học.');
      closeSubjectDialog();
    } catch {
      notifyError('Không thể lưu môn học.');
    }
  };

  const handleDeleteSubject = async () => {
    if (!deleteSubjectTarget) return;

    try {
      await deleteSubjectMutation.mutateAsync({
        subjectId: deleteSubjectTarget.id,
        schoolId: deleteSubjectTarget.schoolId
      });
      notifySuccess('Đã xóa môn học.');
      setDeleteSubjectTarget(null);
    } catch {
      notifyError('Không thể xóa môn học.');
    }
  };

  const openCreateTrainingProgram = () => {
    if (!school) {
      notifyError('Dữ liệu trường chưa sẵn sàng.');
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
      notifyError('Trường là bắt buộc.');
      return;
    }

    if (!trainingProgramForm.code.trim() || !trainingProgramForm.name.trim()) {
      notifyError('Mã chương trình và tên chương trình là bắt buộc.');
      return;
    }

    try {
      await upsertTrainingProgramMutation.mutateAsync(trainingProgramForm);
      notifySuccess(trainingProgramForm.id ? 'Đã cập nhật chương trình đào tạo.' : 'Đã tạo chương trình đào tạo.');
      closeTrainingProgramDialog();
    } catch {
      notifyError('Không thể lưu chương trình đào tạo.');
    }
  };

  const handleDeleteTrainingProgram = async () => {
    if (!deleteTrainingProgramTarget) return;

    try {
      await deleteTrainingProgramMutation.mutateAsync({
        programId: deleteTrainingProgramTarget.id,
        schoolId: deleteTrainingProgramTarget.schoolId
      });
      notifySuccess('Đã xóa chương trình đào tạo.');
      setDeleteTrainingProgramTarget(null);
    } catch {
      notifyError('Không thể xóa chương trình đào tạo.');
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
    setSubjectImportExistingRows([]);
  };

  const closeProgramImportPreview = () => {
    if (bulkImportTrainingProgramsMutation.isPending) return;
    setProgramImportPreviewOpen(false);
    setProgramImportRows([]);
    setProgramImportFileName('');
    setProgramImportExistingRows([]);
  };

  const validateSubjectImportRows = () => {
    if (subjectImportRows.length === 0) return 'Không có môn học nào để import.';
    const duplicateRow = subjectImportRows.find((row) => row.duplicateReasons?.length);
    if (duplicateRow) return 'File import có môn học bị trùng. Vui lòng xử lý các dòng được cảnh báo trước khi import.';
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
    return invalidRow ? 'Vui lòng nhập đủ mã môn, tên môn, mã học phần, số tín chỉ, thang điểm và trạng thái cho tất cả các dòng.' : null;
  };

  const validateProgramImportRows = () => {
    if (programImportRows.length === 0) return 'Không có chương trình đào tạo nào để import.';
    const duplicateRow = programImportRows.find((row) => row.duplicateReasons?.length);
    if (duplicateRow) return 'File import có chương trình đào tạo bị trùng. Vui lòng xử lý các dòng được cảnh báo trước khi import.';
    const invalidRow = programImportRows.find((row) => !row.program_code.trim() || !row.program_name.trim() || !row.status.trim());
    return invalidRow ? 'Vui lòng nhập đủ mã chương trình, tên chương trình và trạng thái cho tất cả các dòng.' : null;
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
          notifyError('File trống hoặc chỉ chứa dòng tiêu đề.');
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
          notifyError('Mẫu file không hợp lệ. Bắt buộc phải có cột "subject_code" và "subject_name".');
          return;
        }

        const subjects: SubjectImportPreviewRow[] = [];
        for (let i = 1; i < rows.length; i++) {
          const row = rows[i];
          if (row.length < 2) continue;

          const subject_code = row[codeIndex] || '';
          const subject_name = row[nameIndex] || '';

          const course_code = (courseCodeIndex !== -1 ? row[courseCodeIndex] : '') || subject_code;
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
          notifyError('Không tìm thấy môn học hợp lệ để import.');
          return;
        }

        const existingSubjects = (await adminSchoolsApi.listSubjects(school.id)).slice(0, 100);
        const subjectsWithWarnings = applySubjectDuplicateWarnings(subjects, existingSubjects);

        setSubjectImportExistingRows(existingSubjects);
        setSubjectImportRows(subjectsWithWarnings);
        setSubjectImportFileName(file.name);
        setSubjectImportPreviewOpen(true);
        if (fileInputSubjectRef.current) fileInputSubjectRef.current.value = '';
      } catch (error: unknown) {
        notifyError(getErrorMessage(error, 'Không thể import môn học.'));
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
          notifyError('File trống hoặc chỉ chứa dòng tiêu đề.');
          return;
        }

        const header = rows[0].map((h) => h.toLowerCase().trim());
        const codeIndex = header.indexOf('program_code');
        const nameIndex = header.indexOf('program_name');
        const descriptionIndex = header.indexOf('description');
        const statusIndex = header.indexOf('status');

        if (codeIndex === -1 || nameIndex === -1) {
          notifyError('Mẫu file không hợp lệ. Bắt buộc phải có cột "program_code" và "program_name".');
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
          notifyError('Không tìm thấy chương trình đào tạo hợp lệ để import.');
          return;
        }

        const existingPrograms = (await adminSchoolsApi.listTrainingPrograms(school.id)).slice(0, 100);
        const programsWithWarnings = applyProgramDuplicateWarnings(programs, existingPrograms);

        setProgramImportExistingRows(existingPrograms);
        setProgramImportRows(programsWithWarnings);
        setProgramImportFileName(file.name);
        setProgramImportPreviewOpen(true);
        if (fileInputProgramRef.current) fileInputProgramRef.current.value = '';
      } catch (error: unknown) {
        notifyError(getErrorMessage(error, 'Không thể import chương trình đào tạo.'));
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
      notifySuccess('Đã import môn học thành công.');
      closeSubjectImportPreview();
    } catch (error: unknown) {
      notifyError(getErrorMessage(error, 'Không thể import môn học.'));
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
      notifySuccess('Đã import chương trình đào tạo thành công.');
      closeProgramImportPreview();
    } catch (error: unknown) {
      notifyError(getErrorMessage(error, 'Không thể import chương trình đào tạo.'));
    }
  };

  const handleDownloadSubjectTemplate = async () => {
    try {
      await adminSchoolsApi.downloadSubjectTemplate();
      notifySuccess('Đã tải mẫu import môn học.');
    } catch {
      notifyError('Không thể tải file mẫu.');
    }
  };

  const handleDownloadProgramTemplate = async () => {
    try {
      await adminSchoolsApi.downloadTrainingProgramTemplate();
      notifySuccess('Đã tải mẫu import chương trình đào tạo.');
    } catch {
      notifyError('Không thể tải file mẫu.');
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
          Quay lại danh sách trường
        </Button>
        <Alert severity="warning">Không tìm thấy trường.</Alert>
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
            Quay lại danh sách trường
          </Button>
          <Box>
            <Typography variant="h3" fontWeight={700}>
              Khu vực quản lý {school.shortName}
            </Typography>
            <Typography color="text.secondary">{school.name}</Typography>
          </Box>
        </Stack>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={activeTab === 'subjects' ? openCreateSubject : openCreateTrainingProgram}
        >
          {activeTab === 'subjects' ? 'Thêm môn học' : 'Thêm chương trình đào tạo'}
        </Button>
      </Stack>

      <Card variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
        <Stack direction={{ xs: 'column', lg: 'row' }} spacing={2} justifyContent="space-between">
          <Stack spacing={1}>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Chip label={school.code} color="primary" variant="outlined" />
              <Chip label={school.district} variant="outlined" />
              <Chip label={getStatusLabel(school.status)} color="success" variant="outlined" sx={{ textTransform: 'none' }} />
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 760 }}>
              {school.description}
            </Typography>
            <Typography variant="body2">
              <strong>Địa chỉ:</strong> {school.address}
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
            Trang web
          </Button>
        </Stack>
      </Card>

      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={activeTab} onChange={(_, val) => setActiveTab(val)}>
          <Tab label="Môn học" value="subjects" />
          <Tab label="Chương trình đào tạo" value="training-programs" />
        </Tabs>
      </Box>

      {activeTab === 'subjects' ? (
        <>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 2 }}>
            <MetricCard label="Môn học hiển thị" value={subjectSummary.total} helper="Sau khi áp dụng bộ lọc hiện tại" />
            <MetricCard label="Đang hoạt động" value={subjectSummary.active} helper="Sẵn sàng cho luồng sử dụng của sinh viên" />
            <MetricCard label="Ngừng hoạt động" value={subjectSummary.inactive} helper="Đang ẩn khỏi danh mục đang dùng" />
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
                      Danh mục môn học
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Tìm kiếm, lọc, tạo mới, chỉnh sửa và xóa môn học của trường này.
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
                    {bulkImportSubjectsMutation.isPending ? 'Đang import...' : 'Import hàng loạt'}
                  </Button>
                  <Button variant="outlined" onClick={handleDownloadSubjectTemplate}>
                    Tải file mẫu
                  </Button>
                  <Button variant="contained" startIcon={<AddIcon />} onClick={openCreateSubject}>
                    Thêm môn học
                  </Button>
                </Stack>
              </Stack>

              <Stack direction={{ xs: 'column', lg: 'row' }} spacing={1.5}>
                <TextField
                  label="Tìm kiếm môn học"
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
                  label="Trạng thái"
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
                  label="Thang điểm"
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
              {subjectsQuery.isError && <Alert severity="error">Không thể tải danh sách môn học.</Alert>}
              {!subjectsQuery.isLoading && subjects.length === 0 && (
                <Alert severity="info">Không có môn học nào phù hợp với bộ lọc hiện tại.</Alert>
              )}

              {!subjectsQuery.isLoading && subjects.length > 0 && (
                <>
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Môn học</TableCell>
                          <TableCell>Mã học phần</TableCell>
                          <TableCell>Tín chỉ</TableCell>
                          <TableCell>Thang điểm</TableCell>
                          <TableCell>Trạng thái</TableCell>
                          <TableCell>Cập nhật</TableCell>
                          <TableCell align="right">Thao tác</TableCell>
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
                                label={getStatusLabel(subject.status)}
                                color={statusChipColor(subject.status)}
                                sx={{ textTransform: 'none' }}
                              />
                            </TableCell>
                            <TableCell>{formatDateTime(subject.updatedAt)}</TableCell>
                            <TableCell align="right">
                              <Tooltip title="Chỉnh sửa môn học">
                                <IconButton size="small" color="primary" onClick={() => openEditSubject(subject)}>
                                  <EditOutlinedIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Xóa môn học">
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
                    labelRowsPerPage="Số dòng mỗi trang:"
                    labelDisplayedRows={({ from, to, count }) => `${from}-${to} trên ${count !== -1 ? count : `hơn ${to}`}`}
                  />
                </>
              )}
            </Stack>
          </Card>
        </>
      ) : (
        <>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 2 }}>
            <MetricCard label="Chương trình hiển thị" value={trainingProgramSummary.total} helper="Sau khi áp dụng bộ lọc hiện tại" />
            <MetricCard label="Đang hoạt động" value={trainingProgramSummary.active} helper="Sẵn sàng cho cấu trúc đào tạo" />
            <MetricCard label="Ngừng hoạt động" value={trainingProgramSummary.inactive} helper="Đang ẩn khỏi danh mục chương trình" />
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
                      Danh mục chương trình đào tạo
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Tìm kiếm, lọc, tạo mới, chỉnh sửa và xóa chương trình đào tạo của trường này.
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
                    {bulkImportTrainingProgramsMutation.isPending ? 'Đang import...' : 'Import hàng loạt'}
                  </Button>
                  <Button variant="outlined" onClick={handleDownloadProgramTemplate}>
                    Tải file mẫu
                  </Button>
                  <Button variant="contained" startIcon={<AddIcon />} onClick={openCreateTrainingProgram}>
                    Thêm chương trình
                  </Button>
                </Stack>
              </Stack>

              <Stack direction={{ xs: 'column', lg: 'row' }} spacing={1.5}>
                <TextField
                  label="Tìm kiếm chương trình đào tạo"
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
                  label="Trạng thái"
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
              {trainingProgramsQuery.isError && <Alert severity="error">Không thể tải danh sách chương trình đào tạo.</Alert>}
              {!trainingProgramsQuery.isLoading && trainingPrograms.length === 0 && (
                <Alert severity="info">Không có chương trình đào tạo nào phù hợp với bộ lọc hiện tại.</Alert>
              )}

              {!trainingProgramsQuery.isLoading && trainingPrograms.length > 0 && (
                <>
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Mã chương trình</TableCell>
                          <TableCell>Tên chương trình</TableCell>
                          <TableCell>Mô tả</TableCell>
                          <TableCell>Trạng thái</TableCell>
                          <TableCell>Cập nhật</TableCell>
                          <TableCell align="right">Thao tác</TableCell>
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
                                label={getStatusLabel(prog.status)}
                                color={statusChipColor(prog.status)}
                                sx={{ textTransform: 'none' }}
                              />
                            </TableCell>
                            <TableCell>{formatDateTime(prog.updatedAt)}</TableCell>
                            <TableCell align="right">
                              <Tooltip title="Chỉnh sửa chương trình đào tạo">
                                <IconButton size="small" color="primary" onClick={() => openEditTrainingProgram(prog)}>
                                  <EditOutlinedIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Xóa chương trình đào tạo">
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
                    labelRowsPerPage="Số dòng mỗi trang:"
                    labelDisplayedRows={({ from, to, count }) => `${from}-${to} trên ${count !== -1 ? count : `hơn ${to}`}`}
                  />
                </>
              )}
            </Stack>
          </Card>
        </>
      )}

      {/* Subject Bulk Import Preview Dialog */}
      <Dialog
        open={subjectImportPreviewOpen}
        onClose={closeSubjectImportPreview}
        fullWidth
        maxWidth="xl"
        PaperProps={{ sx: { width: 'min(1440px, 96vw)' } }}
      >
        <DialogTitle>Rà soát dữ liệu import môn học</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Alert severity="info">
              Rà soát và chỉnh sửa {subjectImportRows.length} môn học từ {subjectImportFileName || 'file đã chọn'} trước khi import.
            </Alert>
            {subjectImportDuplicateCount > 0 && (
              <Alert severity="warning">
                Có {subjectImportDuplicateCount} dòng bị trùng mã môn hoặc mã học phần. Vui lòng chỉnh sửa trước khi import.
              </Alert>
            )}
            <TableContainer sx={{ maxHeight: 520 }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell>Mã môn</TableCell>
                    <TableCell>Tên môn</TableCell>
                    <TableCell>Mã học phần</TableCell>
                    <TableCell>Tín chỉ</TableCell>
                    <TableCell>Thang điểm</TableCell>
                    <TableCell>Trạng thái</TableCell>
                    <TableCell>Mô tả</TableCell>
                    <TableCell align="right">Thao tác</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {subjectImportRows.map((row) => (
                    <Fragment key={row.id}>
                      <TableRow hover sx={row.duplicateReasons?.length ? { bgcolor: 'warning.lighter' } : undefined}>
                        <TableCell sx={{ minWidth: 150 }}>
                          <TextField
                            value={row.subject_code}
                            onChange={(event) =>
                              setSubjectImportRows((prev) =>
                                applySubjectDuplicateWarnings(
                                  prev.map((item) => (item.id === row.id ? { ...item, subject_code: event.target.value } : item))
                                )
                              )
                            }
                            size="small"
                            fullWidth
                            error={!row.subject_code.trim() || hasDuplicateReason(row.duplicateReasons, 'mã môn')}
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
                                applySubjectDuplicateWarnings(
                                  prev.map((item) => (item.id === row.id ? { ...item, course_code: event.target.value } : item))
                                )
                              )
                            }
                            size="small"
                            fullWidth
                            error={!row.course_code.trim() || hasDuplicateReason(row.duplicateReasons, 'mã học phần')}
                          />
                        </TableCell>
                        <TableCell sx={{ minWidth: 96, width: 96 }}>
                          <TextField
                            type="number"
                            value={row.credits}
                            onChange={(event) =>
                              setSubjectImportRows((prev) =>
                                prev.map((item) => (item.id === row.id ? { ...item, credits: Number(event.target.value) } : item))
                              )
                            }
                            size="small"
                            fullWidth
                            inputProps={{ min: 1, max: 20 }}
                            sx={{
                              '& input': {
                                textAlign: 'center'
                              }
                            }}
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
                            <MenuItem value="Active">Đang hoạt động</MenuItem>
                            <MenuItem value="Inactive">Ngừng hoạt động</MenuItem>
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
                          <Tooltip title="Xóa dòng">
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
                      {row.duplicateReasons?.length ? (
                        <TableRow>
                          <TableCell colSpan={8} sx={{ py: 0.75, bgcolor: 'warning.lighter', borderTop: 0 }}>
                            <Typography variant="caption" color="warning.dark">
                              {row.duplicateReasons.join(' • ')}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ) : null}
                    </Fragment>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={closeSubjectImportPreview} disabled={bulkImportSubjectsMutation.isPending}>
            Hủy
          </Button>
          <Button
            variant="contained"
            onClick={handleConfirmSubjectImport}
            disabled={bulkImportSubjectsMutation.isPending || subjectImportRows.length === 0 || subjectImportDuplicateCount > 0}
          >
            {bulkImportSubjectsMutation.isPending ? 'Đang import...' : 'Import môn học'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Training Program Bulk Import Preview Dialog */}
      <Dialog
        open={programImportPreviewOpen}
        onClose={closeProgramImportPreview}
        fullWidth
        maxWidth="lg"
        PaperProps={{ sx: { width: 'min(1180px, 94vw)' } }}
      >
        <DialogTitle>Rà soát dữ liệu import chương trình đào tạo</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Alert severity="info">
              Rà soát và chỉnh sửa {programImportRows.length} chương trình đào tạo từ {programImportFileName || 'file đã chọn'} trước khi
              import.
            </Alert>
            {programImportDuplicateCount > 0 && (
              <Alert severity="warning">
                Có {programImportDuplicateCount} dòng bị trùng mã chương trình. Vui lòng chỉnh sửa trước khi import.
              </Alert>
            )}
            <TableContainer sx={{ maxHeight: 520 }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell>Mã chương trình</TableCell>
                    <TableCell>Tên chương trình</TableCell>
                    <TableCell>Mô tả</TableCell>
                    <TableCell>Trạng thái</TableCell>
                    <TableCell align="right">Thao tác</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {programImportRows.map((row) => (
                    <Fragment key={row.id}>
                      <TableRow hover sx={row.duplicateReasons?.length ? { bgcolor: 'warning.lighter' } : undefined}>
                        <TableCell sx={{ minWidth: 160 }}>
                          <TextField
                            value={row.program_code}
                            onChange={(event) =>
                              setProgramImportRows((prev) =>
                                applyProgramDuplicateWarnings(
                                  prev.map((item) => (item.id === row.id ? { ...item, program_code: event.target.value } : item))
                                )
                              )
                            }
                            size="small"
                            fullWidth
                            error={!row.program_code.trim() || Boolean(row.duplicateReasons?.length)}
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
                            <MenuItem value="Active">Đang hoạt động</MenuItem>
                            <MenuItem value="Inactive">Ngừng hoạt động</MenuItem>
                          </TextField>
                        </TableCell>
                        <TableCell align="right">
                          <Tooltip title="Xóa dòng">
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
                      {row.duplicateReasons?.length ? (
                        <TableRow>
                          <TableCell colSpan={5} sx={{ py: 0.75, bgcolor: 'warning.lighter', borderTop: 0 }}>
                            <Typography variant="caption" color="warning.dark">
                              {row.duplicateReasons.join(' • ')}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ) : null}
                    </Fragment>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={closeProgramImportPreview} disabled={bulkImportTrainingProgramsMutation.isPending}>
            Hủy
          </Button>
          <Button
            variant="contained"
            onClick={handleConfirmProgramImport}
            disabled={bulkImportTrainingProgramsMutation.isPending || programImportRows.length === 0 || programImportDuplicateCount > 0}
          >
            {bulkImportTrainingProgramsMutation.isPending ? 'Đang import...' : 'Import chương trình'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Subject Create/Edit Dialog */}
      <Dialog open={subjectDialogOpen} onClose={closeSubjectDialog} fullWidth maxWidth="sm">
        <DialogTitle>{subjectForm.id ? 'Chỉnh sửa môn học' : 'Tạo môn học'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <TextField label="Trường" value={school.name} fullWidth disabled />
            <TextField
              label="Mã môn"
              value={subjectForm.code}
              onChange={(event) => setSubjectForm((prev) => ({ ...prev, code: event.target.value }))}
              fullWidth
              autoFocus
            />
            <TextField
              label="Tên môn"
              value={subjectForm.name}
              onChange={(event) => setSubjectForm((prev) => ({ ...prev, name: event.target.value }))}
              fullWidth
            />
            <TextField
              label="Mã học phần"
              value={subjectForm.courseCode}
              onChange={(event) => setSubjectForm((prev) => ({ ...prev, courseCode: event.target.value }))}
              fullWidth
            />
            <TextField
              label="Tín chỉ"
              type="number"
              value={subjectForm.credits}
              onChange={(event) => setSubjectForm((prev) => ({ ...prev, credits: Number(event.target.value) }))}
              inputProps={{ min: 1, max: 20 }}
              fullWidth
            />
            <TextField
              select
              label="Thang điểm"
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
              label="Trạng thái"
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
              label="Mô tả"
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
            Hủy
          </Button>
          <Button variant="contained" onClick={handleSaveSubject} disabled={upsertSubjectMutation.isPending}>
            {upsertSubjectMutation.isPending ? 'Đang lưu...' : 'Lưu môn học'}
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
        <DialogTitle>Xóa môn học</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            {deleteSubjectTarget ? `Bạn có chắc muốn xóa "${deleteSubjectTarget.name}" khỏi ${school.shortName} không?` : ''}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteSubjectTarget(null)} disabled={deleteSubjectMutation.isPending}>
            Hủy
          </Button>
          <Button color="error" variant="contained" onClick={handleDeleteSubject} disabled={deleteSubjectMutation.isPending}>
            {deleteSubjectMutation.isPending ? 'Đang xóa...' : 'Xóa'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Training Program Create/Edit Dialog */}
      <Dialog open={trainingProgramDialogOpen} onClose={closeTrainingProgramDialog} fullWidth maxWidth="sm">
        <DialogTitle>{trainingProgramForm.id ? 'Chỉnh sửa chương trình đào tạo' : 'Tạo chương trình đào tạo'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <TextField label="Trường" value={school.name} fullWidth disabled />
            <TextField
              label="Mã chương trình"
              value={trainingProgramForm.code}
              onChange={(event) => setTrainingProgramForm((prev) => ({ ...prev, code: event.target.value }))}
              fullWidth
              autoFocus
            />
            <TextField
              label="Tên chương trình"
              value={trainingProgramForm.name}
              onChange={(event) => setTrainingProgramForm((prev) => ({ ...prev, name: event.target.value }))}
              fullWidth
            />
            <TextField
              select
              label="Trạng thái"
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
              label="Mô tả"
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
            Hủy
          </Button>
          <Button variant="contained" onClick={handleSaveTrainingProgram} disabled={upsertTrainingProgramMutation.isPending}>
            {upsertTrainingProgramMutation.isPending ? 'Đang lưu...' : 'Lưu chương trình'}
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
        <DialogTitle>Xóa chương trình đào tạo</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            {deleteTrainingProgramTarget
              ? `Bạn có chắc muốn xóa "${deleteTrainingProgramTarget.name}" khỏi ${school.shortName} không?`
              : ''}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTrainingProgramTarget(null)} disabled={deleteTrainingProgramMutation.isPending}>
            Hủy
          </Button>
          <Button
            color="error"
            variant="contained"
            onClick={handleDeleteTrainingProgram}
            disabled={deleteTrainingProgramMutation.isPending}
          >
            {deleteTrainingProgramMutation.isPending ? 'Đang xóa...' : 'Xóa'}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
