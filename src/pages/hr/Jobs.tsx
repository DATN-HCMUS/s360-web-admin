import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  InputBase,
  Select,
  MenuItem,
  Button,
  Stack,
  Skeleton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Snackbar,
  Alert,
  type SelectChangeEvent
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { Search, Tune, CheckCircle, HourglassEmpty, Block, DraftsOutlined, WorkOutline, Add } from '@mui/icons-material';

import type { Job, JobStatus, JobFilterParams, JobType, JobCreatePayload, JobUpdatePayload } from 'types';
import { useJobs, useJobStatusCounts, useDeleteJob, useDuplicateJob, useCreateJob, useJob, useUpdateJob, useJobFilterOptions } from 'services/jobService';
import { useMyCompany } from 'services/companyService';
import RichTextEditor, { isRichTextEmpty } from 'components/third-party/RichTextEditor';

// ==============================|| CATEGORY OPTIONS ||============================== //

const DEFAULT_JOB_TYPE_OPTIONS: { value: JobType; label: string }[] = [
  { value: 'full_time', label: 'Toàn thời gian' },
  { value: 'part_time', label: 'Bán thời gian' },
  { value: 'internship', label: 'Thực tập' },
  { value: 'contract', label: 'Hợp đồng' }
];

const JOB_TYPE_VALUES: JobType[] = ['full_time', 'part_time', 'internship', 'contract'];

const normalizeJobType = (value: string): JobType => {
  const trimmed = value.trim().toLowerCase();

  if (JOB_TYPE_VALUES.includes(trimmed as JobType)) {
    return trimmed as JobType;
  }

  const aliasMap: Record<string, JobType> = {
    'full time': 'full_time',
    'toàn thời gian': 'full_time',
    'part time': 'part_time',
    'bán thời gian': 'part_time',
    'intern': 'internship',
    'thực tập': 'internship',
    'hợp đồng': 'contract'
  };

  return aliasMap[trimmed] ?? 'internship';
};

// ==============================|| CREATE JOB FORM STATE ||============================== //

interface CreateJobFormData {
  // Step 1: Thông tin cơ bản
  company: string;
  title: string;
  jobType: JobType;
  category: string;
  subCategory: string;
  location: string;
  jobExperienceLevel: string;
  salary: string;
  description: string;
  // Step 2: Yêu cầu & Quyền lợi
  requirements: string;
  benefits: string;
  deadline: string;
  // Step 3: Xác nhận
}

const INITIAL_FORM_DATA: CreateJobFormData = {
  company: '',
  title: '',
  jobType: 'internship',
  category: '',
  subCategory: '',
  location: '',
  jobExperienceLevel: '',
  salary: '',
  description: '',
  requirements: '',
  benefits: '',
  deadline: ''
};

const STEP_LABELS = ['Thông tin cơ bản', 'Yêu cầu & Quyền lợi', 'Xác nhận & Đăng tin'];

// ==============================|| CREATE JOB DIALOG ||============================== //

interface CreateJobDialogProps {
  open: boolean;
  onClose: () => void;
  companyName: string;
  mode: 'create' | 'edit';
  initialData?: CreateJobFormData;
  onSubmit: (data: CreateJobFormData) => void;
}

const CreateJobDialog = ({ open, onClose, companyName, mode, initialData, onSubmit }: CreateJobDialogProps) => {
  const isEditMode = mode === 'edit';
  const { data: filterOptions } = useJobFilterOptions();
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState<CreateJobFormData>(INITIAL_FORM_DATA);
  const [errors, setErrors] = useState<Partial<Record<keyof CreateJobFormData, string>>>({});

  const jobTypeOptions = filterOptions?.jobType?.length ? filterOptions.jobType : DEFAULT_JOB_TYPE_OPTIONS;
  const categoryOptions = filterOptions?.jobIndustry ?? [];
  const subCategoryOptions = filterOptions?.jobFunction ?? [];
  const locationOptions = filterOptions?.province ?? [];
  const experienceOptions = filterOptions?.jobExperienceLevel ?? [];
  const optionsReady = categoryOptions.length > 0 && subCategoryOptions.length > 0 && locationOptions.length > 0;

  useEffect(() => {
    if (!open) {
      return;
    }

    setActiveStep(0);
    setErrors({});
    setFormData({
      ...(initialData ?? INITIAL_FORM_DATA),
      company: initialData?.company || companyName || ''
    });
  }, [open, initialData, companyName]);

  const handleChange = (field: keyof CreateJobFormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleRichTextChange = (field: keyof CreateJobFormData) => (value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSelectChange = (field: keyof CreateJobFormData) => (e: SelectChangeEvent<string>) => {
    setFormData((prev) => ({
      ...prev,
      [field]: e.target.value,
      ...(field === 'category' ? { subCategory: '' } : {})
    }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Partial<Record<keyof CreateJobFormData, string>> = {};

    if (step === 0) {
      if (!optionsReady) {
        newErrors.category = 'Đang tải danh mục từ hệ thống, vui lòng thử lại';
      }
      if (!formData.title.trim()) newErrors.title = 'Vui lòng nhập tiêu đề';
      if (!formData.jobType) {
        newErrors.jobType = 'Vui lòng chọn loại hình công việc';
      } else if (!JOB_TYPE_VALUES.includes(normalizeJobType(formData.jobType))) {
        newErrors.jobType = 'Loại công việc không hợp lệ';
      }
      if (!formData.category) newErrors.category = 'Vui lòng chọn ngành nghề';
      if (!formData.subCategory) newErrors.subCategory = 'Vui lòng chọn chuyên môn';
      if (!formData.location) newErrors.location = 'Vui lòng chọn địa điểm';
      if (!formData.jobExperienceLevel) newErrors.jobExperienceLevel = 'Vui lòng chọn kinh nghiệm';
      if (!formData.salary.trim()) newErrors.salary = 'Vui lòng nhập mức lương';
      if (isRichTextEmpty(formData.description)) newErrors.description = 'Vui lòng nhập mô tả';
    } else if (step === 1) {
      if (isRichTextEmpty(formData.requirements)) newErrors.requirements = 'Vui lòng nhập yêu cầu';
      if (isRichTextEmpty(formData.benefits)) newErrors.benefits = 'Vui lòng nhập quyền lợi';
      if (!formData.deadline) newErrors.deadline = 'Vui lòng chọn hạn nộp';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(activeStep)) {
      setActiveStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleSubmit = () => {
    onSubmit(formData);
  };

  const handleDialogClose = () => {
    onClose();
  };

  const getCategoryLabel = (value: string) => categoryOptions.find((c) => c.value === value)?.label ?? value;
  const getSubCategoryLabel = (value: string) => subCategoryOptions.find((s) => s.value === value)?.label ?? value;
  const getLocationLabel = (value: string) => locationOptions.find((l) => l.value === value)?.label ?? value;
  const getJobTypeLabel = (value: string) => jobTypeOptions.find((item) => item.value === value)?.label ?? value;
  const getExperienceLabel = (value: string) => experienceOptions.find((item) => item.value === value)?.label ?? value;

  const subCategories = subCategoryOptions;

  return (
    <Dialog
      open={open}
      onClose={handleDialogClose}
      maxWidth="md"
      fullWidth
      PaperProps={{ sx: { borderRadius: 3, overflow: 'visible' } }}
    >
      {/* Header */}
      <DialogTitle sx={{ pb: 0, pr: 6 }}>
        <Typography component="div" variant="h5" fontWeight={700}>
          {isEditMode ? 'Chỉnh sửa tin tuyển dụng' : 'Tạo tin tuyển dụng mới'}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Bước {activeStep + 1}/{STEP_LABELS.length} - {STEP_LABELS[activeStep]}
        </Typography>
        <IconButton
          onClick={handleDialogClose}
          sx={{ position: 'absolute', right: 12, top: 12, color: 'text.secondary' }}
        >
          <Close />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 3 }}>
        {/* Step 1: Thông tin cơ bản */}
        {activeStep === 0 && (
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <TextField
              label="Công ty"
              value={formData.company}
              fullWidth
              size="small"
              slotProps={{ input: { readOnly: true } }}
              sx={{ '& .MuiInputBase-input': { color: 'text.secondary', bgcolor: 'action.hover' } }}
            />

            <TextField
              label="Tiêu đề tin tuyển dụng"
              placeholder="VD: Frontend Developer Intern"
              value={formData.title}
              onChange={handleChange('title')}
              error={!!errors.title}
              helperText={errors.title}
              required
              fullWidth
              size="small"
            />

            <FormControl fullWidth size="small" error={!!errors.jobType} required>
              <InputLabel>Loại công việc</InputLabel>
              <Select value={formData.jobType} onChange={handleSelectChange('jobType')} label="Loại công việc">
                {jobTypeOptions.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
              {errors.jobType && <FormHelperText>{errors.jobType}</FormHelperText>}
            </FormControl>

            <Stack direction="row" spacing={2}>
              <FormControl fullWidth size="small" error={!!errors.category} required>
                <InputLabel>Ngành nghề cấp 1</InputLabel>
                <Select
                  value={formData.category}
                  onChange={handleSelectChange('category')}
                  label="Ngành nghề cấp 1"
                  disabled={!optionsReady}
                >
                  {categoryOptions.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </Select>
                {errors.category && <FormHelperText>{errors.category}</FormHelperText>}
              </FormControl>

              <FormControl fullWidth size="small" error={!!errors.subCategory} required disabled={!optionsReady || !formData.category}>
                <InputLabel>Ngành nghề cấp 2</InputLabel>
                <Select
                  value={formData.subCategory}
                  onChange={handleSelectChange('subCategory')}
                  label="Ngành nghề cấp 2"
                >
                  {subCategories.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </Select>
                {errors.subCategory && <FormHelperText>{errors.subCategory}</FormHelperText>}
              </FormControl>
            </Stack>

            <Stack direction="row" spacing={2}>
              <FormControl fullWidth size="small" error={!!errors.location} required>
                <InputLabel>Địa điểm</InputLabel>
                <Select value={formData.location} onChange={handleSelectChange('location')} label="Địa điểm" disabled={!optionsReady}>
                  {locationOptions.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </Select>
                {errors.location && <FormHelperText>{errors.location}</FormHelperText>}
              </FormControl>

              <FormControl fullWidth size="small" error={!!errors.jobExperienceLevel} required>
                <InputLabel>Kinh nghiệm</InputLabel>
                <Select
                  value={formData.jobExperienceLevel}
                  onChange={handleSelectChange('jobExperienceLevel')}
                  label="Kinh nghiệm"
                >
                  {experienceOptions.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </Select>
                {errors.jobExperienceLevel && <FormHelperText>{errors.jobExperienceLevel}</FormHelperText>}
              </FormControl>

              <TextField
                label="Mức lương (triệu VNĐ)"
                placeholder="VD: 8-12"
                value={formData.salary}
                onChange={handleChange('salary')}
                error={!!errors.salary}
                helperText={errors.salary}
                required
                fullWidth
                size="small"
              />
            </Stack>

            <RichTextEditor
              label="Mô tả công việc"
              placeholder="Mô tả chi tiết về vị trí tuyển dụng..."
              value={formData.description}
              onChange={handleRichTextChange('description')}
              error={!!errors.description}
              helperText={errors.description}
              required
            />
          </Stack>
        )}

        {/* Step 2: Yêu cầu & Quyền lợi */}
        {activeStep === 1 && (
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <RichTextEditor
              label="Yêu cầu ứng viên"
              placeholder="VD: Sinh viên năm 3-4 ngành CNTT, có kiến thức về React..."
              value={formData.requirements}
              onChange={handleRichTextChange('requirements')}
              error={!!errors.requirements}
              helperText={errors.requirements}
              required
            />

            <RichTextEditor
              label="Quyền lợi"
              placeholder="VD: Lương cạnh tranh, đào tạo chuyên sâu, cơ hội chuyển đổi..."
              value={formData.benefits}
              onChange={handleRichTextChange('benefits')}
              error={!!errors.benefits}
              helperText={errors.benefits}
              required
            />

            <TextField
              label="Hạn nộp hồ sơ"
              type="date"
              value={formData.deadline}
              onChange={handleChange('deadline')}
              error={!!errors.deadline}
              helperText={errors.deadline}
              required
              fullWidth
              size="small"
              slotProps={{ inputLabel: { shrink: true } }}
            />
          </Stack>
        )}

        {/* Step 3: Xác nhận */}
        {activeStep === 2 && (
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Typography variant="subtitle1" fontWeight={600}>
              Xem lại thông tin trước khi đăng tin
            </Typography>

            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
              <Stack spacing={1.5}>
                <Box>
                  <Typography variant="caption" color="text.secondary">Công ty</Typography>
                  <Typography variant="body2">{formData.company}</Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">Tiêu đề</Typography>
                  <Typography variant="body1" fontWeight={600}>{formData.title}</Typography>
                </Box>
                <Stack direction="row" spacing={4}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Loại công việc</Typography>
                    <Typography variant="body2">{getJobTypeLabel(formData.jobType)}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Ngành nghề</Typography>
                    <Typography variant="body2">{getCategoryLabel(formData.category)} • {getSubCategoryLabel(formData.subCategory)}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Địa điểm</Typography>
                    <Typography variant="body2">{getLocationLabel(formData.location)}</Typography>
                  </Box>
                </Stack>
                <Stack direction="row" spacing={4}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Kinh nghiệm</Typography>
                    <Typography variant="body2">{getExperienceLabel(formData.jobExperienceLevel)}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Mức lương</Typography>
                    <Typography variant="body2">{formData.salary} triệu VNĐ</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Hạn nộp</Typography>
                    <Typography variant="body2">{formData.deadline}</Typography>
                  </Box>
                </Stack>
                <Box>
                  <Typography variant="caption" color="text.secondary">Mô tả</Typography>
                  <Box sx={{ '& p': { m: 0 }, fontSize: '0.875rem' }} dangerouslySetInnerHTML={{ __html: formData.description }} />
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">Yêu cầu</Typography>
                  <Box sx={{ '& p': { m: 0 }, fontSize: '0.875rem' }} dangerouslySetInnerHTML={{ __html: formData.requirements }} />
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">Quyền lợi</Typography>
                  <Box sx={{ '& p': { m: 0 }, fontSize: '0.875rem' }} dangerouslySetInnerHTML={{ __html: formData.benefits }} />
                </Box>
              </Stack>
            </Paper>
          </Stack>
        )}
      </DialogContent>

      {/* Footer Actions */}
      <DialogActions sx={{ px: 3, pb: 2.5, pt: 1 }}>
        {activeStep > 0 && (
          <Button
            onClick={handleBack}
            startIcon={<ArrowBack />}
            sx={{ textTransform: 'none', borderRadius: 2, mr: 'auto' }}
          >
            Quay lại
          </Button>
        )}
        <Box sx={{ flex: activeStep === 0 ? 1 : 'none' }} />
        {activeStep < STEP_LABELS.length - 1 ? (
          <Button
            variant="contained"
            onClick={handleNext}
            endIcon={<ArrowForward />}
            disabled={!optionsReady}
            sx={{
              textTransform: 'none',
              borderRadius: 2,
              fontWeight: 600,
              px: 4,
              boxShadow: 'none',
              '&:hover': { boxShadow: 'none' }
            }}
          >
            Tiếp tục
          </Button>
        ) : (
          <Button
            variant="contained"
            onClick={handleSubmit}
            sx={{
              textTransform: 'none',
              borderRadius: 2,
              fontWeight: 600,
              px: 4,
              boxShadow: 'none',
              '&:hover': { boxShadow: 'none' }
            }}
          >
            {isEditMode ? 'Lưu thay đổi' : 'Đăng tin tuyển dụng'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

interface JobDetailDialogProps {
  open: boolean;
  jobId: string | null;
  onClose: () => void;
  onEdit: (job: Job) => void;
}

const JobDetailDialog = ({ open, jobId, onClose, onEdit }: JobDetailDialogProps) => {
  const { data: job, isLoading, isError } = useJob(jobId ?? '', open && !!jobId);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
      <DialogTitle sx={{ pb: 1, pr: 6 }}>
        <Typography component="div" variant="h5" fontWeight={700}>
          {job?.title || 'Chi tiết tin tuyển dụng'}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {job ? `${job.category} • ${job.subCategory}` : isLoading ? 'Đang tải dữ liệu từ hệ thống...' : 'Chi tiết tin tuyển dụng'}
        </Typography>
        <IconButton onClick={onClose} sx={{ position: 'absolute', right: 12, top: 12, color: 'text.secondary' }}>
          <Close />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        {isLoading ? (
          <Stack spacing={1.5}>
            <Skeleton variant="rounded" height={90} sx={{ borderRadius: 2 }} />
            <Skeleton variant="text" width="100%" />
            <Skeleton variant="text" width="80%" />
          </Stack>
        ) : isError || !job ? (
          <Paper elevation={0} sx={{ p: 3, borderRadius: 2, bgcolor: 'background.default' }}>
            <Typography variant="body2" color="text.secondary">
              Không tải được chi tiết tin tuyển dụng. Vui lòng thử lại.
            </Typography>
          </Paper>
        ) : (
          <Stack spacing={2}>
            <Stack direction="row" spacing={4}>
              <Typography variant="body2" color="text.secondary">
                Địa điểm: <Typography component="span" color="text.primary">{job.location}</Typography>
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Lương: <Typography component="span" color="text.primary">{job.salaryMin}-{job.salaryMax} triệu VNĐ</Typography>
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Hạn nộp:{' '}
                <Typography component="span" color="text.primary">{new Date(job.deadline).toLocaleDateString('vi-VN')}</Typography>
              </Typography>
            </Stack>

            <Box>
              <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 0.5 }}>
                Mô tả công việc
              </Typography>
              <Box sx={{ '& p': { m: 0 }, '& ul, & ol': { my: 0, pl: 2.5 } }} dangerouslySetInnerHTML={{ __html: job.description || '-' }} />
            </Box>

            <Box>
              <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 0.5 }}>
                Yêu cầu
              </Typography>
              <Box sx={{ '& p': { m: 0 }, '& ul, & ol': { my: 0, pl: 2.5 } }} dangerouslySetInnerHTML={{ __html: job.requirements || '-' }} />
            </Box>

            <Box>
              <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 0.5 }}>
                Quyền lợi
              </Typography>
              <Box sx={{ '& p': { m: 0 }, '& ul, & ol': { my: 0, pl: 2.5 } }} dangerouslySetInnerHTML={{ __html: job.benefits || '-' }} />
            </Box>
          </Stack>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} sx={{ textTransform: 'none', borderRadius: 2 }}>
          Đóng
        </Button>
        <Button
          variant="contained"
          onClick={() => {
            if (job) onEdit(job);
          }}
          sx={{ textTransform: 'none', borderRadius: 2, boxShadow: 'none', '&:hover': { boxShadow: 'none' } }}
        >
          Chỉnh sửa
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const parseSalaryRange = (salary: string): { salaryMin: number; salaryMax: number } => {
  const [rawMin, rawMax] = salary.split('-').map((part) => Number(part.trim().replace(/[^\d]/g, '')));

  if (!Number.isFinite(rawMin) && !Number.isFinite(rawMax)) {
    return { salaryMin: 0, salaryMax: 0 };
  }

  if (!Number.isFinite(rawMax)) {
    return { salaryMin: rawMin, salaryMax: rawMin };
  }

  return {
    salaryMin: Math.min(rawMin, rawMax),
    salaryMax: Math.max(rawMin, rawMax)
  };
};

const toDeadlineIso = (value: string): string => {
  if (!value) {
    return new Date().toISOString();
  }

  return new Date(`${value}T23:59:59.000Z`).toISOString();
};

// ==============================|| STATUS CONFIG ||============================== //

interface StatusConfig {
  label: string;
  color: string;
  bgColor: string;
  icon: React.ReactNode;
}

const STATUS_MAP: Record<JobStatus, StatusConfig> = {
  active: {
    label: 'Đang hiển thị',
    color: '#2e7d32',
    bgColor: '#e8f5e9',
    icon: <CheckCircle sx={{ fontSize: 16 }} />
  },
  pending: {
    label: 'Chờ duyệt',
    color: '#ed6c02',
    bgColor: '#fff3e0',
    icon: <HourglassEmpty sx={{ fontSize: 16 }} />
  },
  expired: {
    label: 'Hết hạn',
    color: '#d32f2f',
    bgColor: '#ffebee',
    icon: <Block sx={{ fontSize: 16 }} />
  },
  draft: {
    label: 'Nháp',
    color: '#757575',
    bgColor: '#f5f5f5',
    icon: <DraftsOutlined sx={{ fontSize: 16 }} />
  }
};

const UNKNOWN_STATUS_CONFIG: StatusConfig = {
  label: 'Không xác định',
  color: '#757575',
  bgColor: '#f5f5f5',
  icon: <DraftsOutlined sx={{ fontSize: 16 }} />
};

// ==============================|| STATUS TAB ||============================== //

interface StatusTabProps {
  count: number;
  label: string;
  selected: boolean;
  onClick: () => void;
}

const StatusTab = ({ count, label, selected, onClick }: StatusTabProps) => {
  const theme = useTheme();

  return (
    <Paper
      elevation={0}
      onClick={onClick}
      sx={{
        flex: 1,
        minWidth: 140,
        py: 2.5,
        px: 2,
        textAlign: 'center',
        cursor: 'pointer',
        borderRadius: 3,
        border: '2px solid',
        borderColor: selected ? 'primary.main' : 'divider',
        bgcolor: selected ? alpha(theme.palette.primary.main, 0.04) : 'background.paper',
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          borderColor: selected ? 'primary.main' : alpha(theme.palette.primary.main, 0.4),
          bgcolor: selected ? alpha(theme.palette.primary.main, 0.06) : alpha(theme.palette.primary.main, 0.02)
        }
      }}
    >
      <Typography
        variant="h3"
        sx={{
          fontWeight: 700,
          color: selected ? 'primary.main' : 'text.primary',
          mb: 0.5
        }}
      >
        {count}
      </Typography>
      <Typography
        variant="body2"
        sx={{
          color: selected ? 'primary.main' : 'text.secondary',
          fontWeight: selected ? 600 : 400
        }}
      >
        {label}
      </Typography>
    </Paper>
  );
};

// ==============================|| JOB CARD ||============================== //

interface JobCardProps {
  job: Job;
  onView: (job: Job) => void;
  onEdit: (job: Job) => void;
  onDuplicate: (job: Job) => void;
  onDelete: (job: Job) => void;
}

const JobCard = ({ job, onView, onEdit, onDuplicate, onDelete }: JobCardProps) => {
  const theme = useTheme();
  const statusConfig = STATUS_MAP[job.status] ?? UNKNOWN_STATUS_CONFIG;
  const views = Number.isFinite(job.views) ? job.views : 0;
  const applicants = Number.isFinite(job.applicants) ? job.applicants : 0;
  const categoryText = typeof job.category === 'string' ? job.category : String(job.category ?? '');
  const subCategoryText = typeof job.subCategory === 'string' ? job.subCategory : String(job.subCategory ?? '');
  const locationText = typeof job.location === 'string' ? job.location : String(job.location ?? '');
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setMenuAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setMenuAnchorEl(null);
  };

  const formatSalary = (min: number, max: number) => {
    return `${min}-${max} triệu`;
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) {
      return '-';
    }

    const date = new Date(dateStr);
    if (Number.isNaN(date.getTime())) {
      return '-';
    }

    return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
  };

  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          borderColor: alpha(theme.palette.primary.main, 0.3),
          boxShadow: `0 4px 20px ${alpha(theme.palette.primary.main, 0.08)}`
        }
      }}
    >
      {/* Header: Title + Status + More */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h5" fontWeight={700} sx={{ mb: 0.5 }}>
            {job.title}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {categoryText} • {subCategoryText}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 2 }}>
          <Chip
            icon={statusConfig.icon as React.ReactElement}
            label={statusConfig.label}
            size="small"
            sx={{
              color: statusConfig.color,
              bgcolor: statusConfig.bgColor,
              fontWeight: 600,
              fontSize: '0.75rem',
              '& .MuiChip-icon': {
                color: statusConfig.color
              }
            }}
          />
          <IconButton size="small" onClick={handleMenuOpen}>
            <MoreVert fontSize="small" />
          </IconButton>
          <Menu
            anchorEl={menuAnchorEl}
            open={Boolean(menuAnchorEl)}
            onClose={handleMenuClose}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          >
            <MenuItem
              onClick={() => {
                handleMenuClose();
                onView(job);
              }}
            >
              <Visibility sx={{ mr: 1, fontSize: 18 }} /> Xem chi tiết
            </MenuItem>
            <MenuItem
              onClick={() => {
                handleMenuClose();
                onEdit(job);
              }}
            >
              <Edit sx={{ mr: 1, fontSize: 18 }} /> Chỉnh sửa
            </MenuItem>
            <MenuItem
              onClick={() => {
                handleMenuClose();
                onDuplicate(job);
              }}
            >
              <ContentCopy sx={{ mr: 1, fontSize: 18 }} /> Sao chép
            </MenuItem>
            <MenuItem
              onClick={() => {
                handleMenuClose();
                onDelete(job);
              }}
              sx={{ color: 'error.main' }}
            >
              <Delete sx={{ mr: 1, fontSize: 18 }} /> Xóa
            </MenuItem>
          </Menu>
        </Box>
      </Box>

      {/* Info: Location, Salary, Deadline */}
      <Stack direction="row" spacing={3} sx={{ mb: 2, mt: 1.5 }}>
        <Stack direction="row" spacing={0.5} alignItems="center">
          <LocationOn sx={{ fontSize: 18, color: 'text.secondary' }} />
          <Typography variant="body2" color="text.secondary">
            {locationText}
          </Typography>
        </Stack>
        <Stack direction="row" spacing={0.5} alignItems="center">
          <AttachMoney sx={{ fontSize: 18, color: 'text.secondary' }} />
          <Typography variant="body2" color="text.secondary">
            {formatSalary(job.salaryMin, job.salaryMax)}
          </Typography>
        </Stack>
        <Stack direction="row" spacing={0.5} alignItems="center">
          <CalendarToday sx={{ fontSize: 16, color: 'text.secondary' }} />
          <Typography variant="body2" color="text.secondary">
            Hết hạn: {formatDate(job.deadline)}
          </Typography>
        </Stack>
      </Stack>

      {/* Stats: Views + Applicants */}
      <Stack direction="row" spacing={3} sx={{ mb: 2.5 }}>
        <Stack direction="row" spacing={0.5} alignItems="center">
          <Visibility sx={{ fontSize: 18, color: 'primary.main' }} />
          <Typography variant="body2" fontWeight={600} color="primary.main">
            {views.toLocaleString()}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            lượt xem
          </Typography>
        </Stack>
        <Stack direction="row" spacing={0.5} alignItems="center">
          <PeopleAlt sx={{ fontSize: 18, color: 'primary.main' }} />
          <Typography variant="body2" fontWeight={600} color="primary.main">
            {applicants.toLocaleString()}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            ứng viên
          </Typography>
        </Stack>
      </Stack>

      {/* Action Buttons */}
      <Stack direction="row" spacing={1.5}>
        <Button
          variant="contained"
          size="small"
          onClick={() => onView(job)}
          sx={{
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 600,
            px: 2,
            boxShadow: 'none',
            '&:hover': { boxShadow: 'none' }
          }}
        >
          Xem chi tiết
        </Button>
        <Button
          variant="outlined"
          size="small"
          startIcon={<Edit sx={{ fontSize: 16 }} />}
          onClick={() => onEdit(job)}
          sx={{
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 600,
            px: 2
          }}
        >
          Chỉnh sửa
        </Button>
        <Button
          variant="outlined"
          size="small"
          startIcon={<ContentCopy sx={{ fontSize: 16 }} />}
          onClick={() => onDuplicate(job)}
          sx={{
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 600,
            px: 2
          }}
        >
          Sao chép
        </Button>
        <Button
          variant="outlined"
          size="small"
          color="error"
          startIcon={<Delete sx={{ fontSize: 16 }} />}
          onClick={() => onDelete(job)}
          sx={{
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 600,
            px: 2
          }}
        >
          Xóa
        </Button>
      </Stack>
    </Paper>
  );
};

// ==============================|| JOB CARD SKELETON ||============================== //

const JobCardSkeleton = () => (
  <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
      <Box sx={{ flex: 1 }}>
        <Skeleton variant="text" width="60%" height={28} />
        <Skeleton variant="text" width="40%" height={20} />
      </Box>
      <Skeleton variant="rounded" width={100} height={24} sx={{ borderRadius: 2 }} />
    </Box>
    <Stack direction="row" spacing={3} sx={{ mb: 2, mt: 1.5 }}>
      <Skeleton variant="text" width={80} height={20} />
      <Skeleton variant="text" width={80} height={20} />
      <Skeleton variant="text" width={120} height={20} />
    </Stack>
    <Stack direction="row" spacing={3} sx={{ mb: 2.5 }}>
      <Skeleton variant="text" width={100} height={20} />
      <Skeleton variant="text" width={80} height={20} />
    </Stack>
    <Stack direction="row" spacing={1.5}>
      <Skeleton variant="rounded" width={90} height={32} sx={{ borderRadius: 2 }} />
      <Skeleton variant="rounded" width={100} height={32} sx={{ borderRadius: 2 }} />
      <Skeleton variant="rounded" width={90} height={32} sx={{ borderRadius: 2 }} />
      <Skeleton variant="rounded" width={70} height={32} sx={{ borderRadius: 2 }} />
    </Stack>
  </Paper>
);

// ==============================|| JOBS PAGE ||============================== //

const Jobs = () => {
  const theme = useTheme();
  const { data: myCompany } = useMyCompany();

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<JobStatus | 'all'>('all');
  const [selectedStatusTab, setSelectedStatusTab] = useState<JobStatus | 'all'>('all');

  // Dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [jobToDelete, setJobToDelete] = useState<JobListItem | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);

  // API filter params
  const filterParams: JobFilterParams = {
    page: 1,
    limit: 20,
    search: searchQuery || undefined,
    status: selectedStatusTab !== 'all' ? selectedStatusTab : undefined
  };

  // ── API hooks ────────────────────────────────────────────────────────────
  const { data: jobsData, isLoading: isLoadingJobs } = useJobs(_filterParams);
  const { data: statusCounts, isLoading: isLoadingCounts } = useJobStatusCounts();
  const deleteJobMutation = useDeleteJob();
  const duplicateJobMutation = useDuplicateJob();
  const createJobMutation = useCreateJob();
  const updateJobMutation = useUpdateJob();

  const jobs = Array.isArray(jobsData?.data) ? jobsData.data : [];

  const mapJobToFormData = useCallback(
    (job: Job): CreateJobFormData => ({
      company: job.company || myCompany?.name || '',
      title: job.title || '',
      jobType: ((job as any).jobType || (job as any).job_type || 'internship') as JobType,
      category: ((job as any).jobIndustryId || (job as any).job_industry_id || job.category || '') as string,
      subCategory: ((job as any).jobFunctionId || (job as any).job_function_id || job.subCategory || '') as string,
      location: ((job as any).provinceId || (job as any).province_id || job.location || '') as string,
      jobExperienceLevel: ((job as any).jobExperienceLevelId || (job as any).job_experience_level_id || '') as string,
      salary: job.salary || `${job.salaryMin}-${job.salaryMax}`,
      description: job.description || '',
      requirements: job.requirements || '',
      benefits: job.benefits || '',
      deadline: job.deadline ? new Date(job.deadline).toISOString().slice(0, 10) : ''
    }),
    [myCompany?.name]
  );

  // ── Handlers ────────────────────────────────────────────────────────────
  const handleStatusTabChange = useCallback((status: JobStatus | 'all') => {
    setSelectedStatusTab(status);
    setStatusFilter(status);
  }, []);

  const handleStatusFilterChange = (event: SelectChangeEvent<string>) => {
    const value = event.target.value as JobStatus | 'all';
    setStatusFilter(value);
    setSelectedStatusTab(value);
  };

  const handleViewJob = useCallback((job: Job) => {
    setSelectedJobId(job.id);
    setDetailDialogOpen(true);
  }, []);

  const handleEditJob = useCallback((job: Job) => {
    setEditingJob(job);
    setEditDialogOpen(true);
    setDetailDialogOpen(false);
  }, []);

  const handleDuplicateJob = useCallback((job: Job) => {
    duplicateJobMutation.mutate(job.id);
  }, [duplicateJobMutation]);

  const handleDeleteClick = useCallback((job: JobListItem) => {
    setJobToDelete(job);
    setDeleteDialogOpen(true);
  }, []);

  const handleDeleteConfirm = useCallback(() => {
    if (jobToDelete) {
      deleteJobMutation.mutate(jobToDelete.id);
      deleteJobMutation.mutate(jobToDelete.id);
    }
    setDeleteDialogOpen(false);
    setJobToDelete(null);
  }, [deleteJobMutation, jobToDelete]);

  const handleDeleteCancel = useCallback(() => {
    setDeleteDialogOpen(false);
    setJobToDelete(null);
  }, []);

  const handleCreateJob = useCallback((formData: CreateJobFormData) => {
    const { salaryMin, salaryMax } = parseSalaryRange(formData.salary);

    const payload: JobCreatePayload = {
      company: formData.company,
      companyId: myCompany?.id,
      title: formData.title,
      description: formData.description,
      requirements: formData.requirements,
      benefits: formData.benefits,
      deadline: toDeadlineIso(formData.deadline),
      jobType: normalizeJobType(formData.jobType),
      jobIndustryId: formData.category,
      jobFunctionId: formData.subCategory,
      provinceId: formData.location,
      jobExperienceLevelId: formData.jobExperienceLevel,
      salaryMin,
      salaryMax
    };

    createJobMutation.mutate(payload, {
      onSuccess: () => {
        setCreateDialogOpen(false);
        setSearchQuery('');
        setStatusFilter('all');
        setSelectedStatusTab('all');
      }
    });
  }, [createJobMutation, myCompany?.id]);

  const handleUpdateJob = useCallback((formData: CreateJobFormData) => {
    if (!editingJob) return;

    const { salaryMin, salaryMax } = parseSalaryRange(formData.salary);

    const payload: JobUpdatePayload = {
      company: formData.company,
      companyId: myCompany?.id,
      title: formData.title,
      description: formData.description,
      requirements: formData.requirements,
      benefits: formData.benefits,
      deadline: toDeadlineIso(formData.deadline),
      jobType: normalizeJobType(formData.jobType),
      jobIndustryId: formData.category,
      jobFunctionId: formData.subCategory,
      provinceId: formData.location,
      jobExperienceLevelId: formData.jobExperienceLevel,
      salaryMin,
      salaryMax
    };

    updateJobMutation.mutate({
      id: editingJob.id,
      jobData: payload
    });

    setEditDialogOpen(false);
    setEditingJob(null);
  }, [editingJob, myCompany?.id, updateJobMutation]);

  // ── Status tabs config ──────────────────────────────────────────────────
  const statusTabs: { key: JobStatus | 'all'; label: string; color?: string; icon?: React.ReactNode }[] = [
    { key: 'all', label: t('job.all'), color: theme.palette.primary.main, icon: <WorkOutline sx={{ fontSize: 16 }} /> },
    { key: 'active', label: t('job.active'), color: theme.palette.success.main, icon: <CheckCircle sx={{ fontSize: 16 }} /> },
    { key: 'pending', label: t('job.pending'), color: theme.palette.warning.main, icon: <HourglassEmpty sx={{ fontSize: 16 }} /> },
    { key: 'expired', label: t('job.expired'), color: theme.palette.error.main, icon: <Block sx={{ fontSize: 16 }} /> },
    { key: 'draft', label: t('job.draft'), color: theme.palette.text.secondary, icon: <DraftsOutlined sx={{ fontSize: 16 }} /> }
  ];

  return (
    <Box>
      {/* ── Page Header ─────────────────────────────────────────────────── */}
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: ui.sectionGap }}>
        <Box>
          <Typography variant="h2" sx={{ lineHeight: 1.25 }}>
            {t('job.title')}
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
            {t('job.manageJobsSubtitle')}
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setCreateDialogOpen(true)}
        >
          {t('job.createNew')}
        </Button>
      </Stack>

      {/* ── Search & Filters ────────────────────────────────────────────── */}
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: ui.sectionGap }}>
        {/* Search Input */}
        <Paper
          elevation={0}
          sx={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            px: 2,
            py: 0.5,
            borderRadius: ui.controlRadius,
            border: '1px solid',
            borderColor: 'divider',
            '&:focus-within': {
              borderColor: 'primary.main'
            }
          }}
        >
          <Search sx={{ color: 'text.secondary', mr: 1 }} />
          <InputBase
            fullWidth
            placeholder={t('job.searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </Paper>

        {/* Status Filter Dropdown */}
        <Select
          value={statusFilter}
          onChange={handleStatusFilterChange}
          size="small"
          displayEmpty
          sx={{
            minWidth: 180,
            borderRadius: 2,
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
          <MenuItem value="all">{t('job.allStatuses')}</MenuItem>
          <MenuItem value="active">{t('job.active')}</MenuItem>
          <MenuItem value="pending">{t('job.pending')}</MenuItem>
          <MenuItem value="expired">{t('job.expired')}</MenuItem>
          <MenuItem value="draft">{t('job.draft')}</MenuItem>
        </Select>

        {/* Advanced Filter Button */}
        <Button
          variant="outlined"
          startIcon={<Tune />}
          sx={{
            borderColor: 'divider',
            color: 'text.primary',
            '&:hover': {
              borderColor: 'primary.main',
              bgcolor: alpha(theme.palette.primary.main, 0.04)
            }
          }}
        >
          {t('job.advancedFilter')}
        </Button>
      </Stack>

      {/* ── Status Summary Tabs ─────────────────────────────────────────── */}
      <Stack direction="row" spacing={2} sx={{ mb: ui.sectionGap, overflowX: 'auto', pb: 0.5 }}>
        {isLoadingCounts
          ? statusTabs.map((tab) => (
              <Skeleton key={tab.key} variant="rounded" sx={{ flex: 1, minWidth: 140, height: 84, borderRadius: ui.cardRadius }} />
            ))
          : statusTabs.map((tab) => (
              <StatusTab
                key={tab.key}
                count={statusCounts?.[tab.key] ?? 0}
                label={tab.label}
                selected={selectedStatusTab === tab.key}
                onClick={() => handleStatusTabChange(tab.key)}
                color={tab.color}
                icon={tab.icon}
              />
            ))}
      </Stack>

      {/* ── Job List ────────────────────────────────────────────────────── */}
      <Stack spacing={2}>
        {isLoadingJobs ? (
          // Loading skeletons
          Array.from({ length: 3 }).map((_, index) => <JobCardSkeleton key={index} />)
        ) : jobs.length === 0 ? (
        ) : jobs.length === 0 ? (
          // Empty state
          <Paper
            elevation={0}
            sx={{
              p: 6,
              borderRadius: ui.cardRadius,
              border: '1px solid',
              borderColor: 'divider',
              textAlign: 'center'
            }}
          >
            <Typography variant="h6" color="text.secondary" gutterBottom>
              {t('job.noJobsFound')}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {searchQuery ? `${t('job.noSearchResults')} "${searchQuery}"` : t('job.noJobsInCategory')}
            </Typography>
          </Paper>
        ) : (
          // Job cards
          jobs.map((job) => (
          jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onView={handleViewJob}
              onEdit={handleEditJob}
              onDuplicate={handleDuplicateJob}
              onDelete={handleDeleteClick}
            />
          ))
        )}
      </Stack>

      {/* ── Create Job Dialog ──────────────────────────────────────────── */}
      <CreateJobDialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        companyName={myCompany?.name || ''}
        mode="create"
        onSubmit={handleCreateJob}
      />

      {/* ── Edit Job Dialog ────────────────────────────────────────────── */}
      <CreateJobDialog
        open={editDialogOpen}
        onClose={() => {
          setEditDialogOpen(false);
          setEditingJob(null);
        }}
        companyName={myCompany?.name || ''}
        mode="edit"
        initialData={editingJob ? mapJobToFormData(editingJob) : undefined}
        onSubmit={handleUpdateJob}
      />

      {/* ── Detail Job Dialog ──────────────────────────────────────────── */}
      <JobDetailDialog
        open={detailDialogOpen}
        jobId={selectedJobId}
        onClose={() => {
          setDetailDialogOpen(false);
          setSelectedJobId(null);
        }}
        onEdit={handleEditJob}
      />

      {/* ── Delete Confirmation Dialog ──────────────────────────────────── */}
      <Dialog open={deleteDialogOpen} onClose={handleDeleteCancel} PaperProps={{ sx: { borderRadius: ui.cardRadius, minWidth: { xs: 320, sm: 420 } } }}>
        <DialogTitle>{t('job.confirmDelete')}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {t('job.confirmDeleteMessage')} <strong>{jobToDelete?.title}</strong>
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleDeleteCancel}>
            {t('job.cancel')}
          </Button>
          <Button onClick={handleDeleteConfirm} variant="contained" color="error">
            {t('job.delete')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Snackbar Notifications ──────────────────────────────────────── */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Jobs;
