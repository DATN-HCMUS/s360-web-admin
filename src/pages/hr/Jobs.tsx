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
  Chip,
  IconButton,
  Stack,
  Skeleton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Menu,
  TextField,
  FormControl,
  InputLabel,
  FormHelperText,
  Avatar,
  Snackbar,
  Alert,
  type SelectChangeEvent
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  Search,
  Tune,
  LocationOn,
  AttachMoney,
  CalendarToday,
  Visibility,
  PeopleAlt,
  CheckCircle,
  MoreVert,
  Edit,
  ContentCopy,
  Delete,
  HourglassEmpty,
  Block,
  DraftsOutlined,
  WorkOutline,
  Add,
  Close,
  ArrowBack,
  ArrowForward
} from '@mui/icons-material';

import { jwtDecode } from 'jwt-decode';
import type { JobListItem, JobStatus, JobFilterParams } from 'types';
import { useJobs, useJobStatusCounts, useDeleteJob, useDuplicateJob, useCreateJob, useJobFilterOptions } from 'services/jobService';
import { useAppSelector } from 'redux/hooks';
import RichTextEditor, { isRichTextEmpty } from 'components/third-party/RichTextEditor';



// ==============================|| UTILS ||============================== //

/** Extract company name from email domain. e.g. hr@vietmap.com.vn → Vietmap */
const extractCompanyFromEmail = (email: string): string => {
  const domain = email.split('@')[1];
  if (!domain) return '';
  // Take the first part of the domain (before first dot)
  const name = domain.split('.')[0];
  // Capitalize first letter
  return name.charAt(0).toUpperCase() + name.slice(1);
};

// ==============================|| CREATE JOB FORM STATE ||============================== //

interface CreateJobFormData {
  company: string;
  title: string;
  jobIndustryId: string;
  jobFunctionId: string;
  jobExperienceLevelId: string;
  jobType: string;
  address: string;
  provinceId: string;
  salaryMin: number | '';
  salaryMax: number | '';
  currencyId: string;
  description: string;
  requirements: string;
  benefits: string;
  applicationMethod: string;
  applicationUrl: string;
  applicationEmail: string;
  deadline: string;
}

const INITIAL_FORM_DATA: CreateJobFormData = {
  company: '',
  title: '',
  jobIndustryId: '',
  jobFunctionId: '',
  jobExperienceLevelId: '',
  jobType: 'full_time',
  address: '',
  provinceId: '',
  salaryMin: '',
  salaryMax: '',
  currencyId: '',
  description: '',
  requirements: '',
  benefits: '',
  applicationMethod: 'internal',
  applicationUrl: '',
  applicationEmail: '',
  deadline: ''
};

const STEP_LABELS = ['Thông tin cơ bản', 'Yêu cầu & Quyền lợi', 'Xác nhận & Đăng tin'];

// ==============================|| CREATE JOB DIALOG ||============================== //

interface CreateJobDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CreateJobFormData) => void;
}

const CreateJobDialog = ({ open, onClose, onSubmit }: CreateJobDialogProps) => {
  const accessToken = useAppSelector((state) => state.adminAuth.accessToken);
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState<CreateJobFormData>(INITIAL_FORM_DATA);
  const [errors, setErrors] = useState<Partial<Record<keyof CreateJobFormData, string>>>({});

  const { data: filterFields = [] } = useJobFilterOptions();

  const industries = filterFields.find((f) => f.field === 'job_industry_id')?.options ?? [];
  const jobFunctions = filterFields.find((f) => f.field === 'job_function_id')?.options ?? [];
  const experienceLevels = filterFields.find((f) => f.field === 'job_experience_level_id')?.options ?? [];
  const provinces = filterFields.find((f) => f.field === 'province_id')?.options ?? [];
  const jobTypes = filterFields.find((f) => f.field === 'job_type')?.options ?? [];
  const currencies = useMemo(
    () => (filterFields as Array<{ field: string; options: { label: string; value: string }[] }>).find((f) => f.field === 'currency_id')?.options ?? [],
    [filterFields]
  );

  // Auto-detect company from HR email and set first currency as default
  useEffect(() => {
    if (open && accessToken) {
      const updates: Partial<CreateJobFormData> = {};
      try {
        const decoded = jwtDecode<{ email?: string }>(accessToken);
        if (decoded.email) {
          updates.company = extractCompanyFromEmail(decoded.email);
        }
      } catch {
        /* ignore */
      }

      if (currencies.length > 0 && !formData.currencyId) {
        updates.currencyId = currencies[0].value;
      }

      if (Object.keys(updates).length > 0) {
        setFormData((prev) => ({ ...prev, ...updates }));
      }
    }
  }, [open, accessToken, currencies, formData.currencyId]);

  const handleChange = (field: keyof CreateJobFormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = e.target.type === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleRichTextChange = (field: keyof CreateJobFormData) => (value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSelectChange = (field: keyof CreateJobFormData) => (e: SelectChangeEvent<string>) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Partial<Record<keyof CreateJobFormData, string>> = {};

    if (step === 0) {
      if (!formData.title.trim()) newErrors.title = 'Vui lòng nhập tiêu đề';
      if (!formData.jobIndustryId) newErrors.jobIndustryId = 'Vui lòng chọn ngành nghề';
      if (!formData.jobFunctionId) newErrors.jobFunctionId = 'Vui lòng chọn chức năng';
      if (!formData.jobExperienceLevelId) newErrors.jobExperienceLevelId = 'Vui lòng chọn cấp bậc';
      if (!formData.provinceId) newErrors.provinceId = 'Vui lòng chọn địa điểm';
      if (formData.salaryMin === '') newErrors.salaryMin = 'Vui lòng nhập lương tối thiểu';
      if (formData.salaryMax === '') newErrors.salaryMax = 'Vui lòng nhập lương tối đa';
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
    handleReset();
  };

  const handleReset = () => {
    setActiveStep(0);
    setFormData(INITIAL_FORM_DATA);
    setErrors({});
  };

  const handleDialogClose = () => {
    handleReset();
    onClose();
  };

  const getIndustryLabel = (value: string) => industries.find((i) => i.value === value)?.label ?? value;
  const getFunctionLabel = (value: string) => jobFunctions.find((f) => f.value === value)?.label ?? value;
  const getProvinceLabel = (value: string) => provinces.find((p) => p.value === value)?.label ?? value;

  return (
    <Dialog open={open} onClose={handleDialogClose} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: 3, overflow: 'visible' } }}>
      {/* Header */}
      <DialogTitle sx={{ pb: 0, pr: 6 }}>
        <Typography variant="h5" fontWeight={700}>
          Tạo tin tuyển dụng mới
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Bước {activeStep + 1}/{STEP_LABELS.length} - {STEP_LABELS[activeStep]}
        </Typography>
        <IconButton onClick={handleDialogClose} sx={{ position: 'absolute', right: 12, top: 12, color: 'text.secondary' }}>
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

            <Stack direction="row" spacing={2}>
              <FormControl fullWidth size="small" error={!!errors.jobIndustryId} required>
                <InputLabel>Ngành nghề</InputLabel>
                <Select value={formData.jobIndustryId} onChange={handleSelectChange('jobIndustryId')} label="Ngành nghề">
                  {industries.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </Select>
                {errors.jobIndustryId && <FormHelperText>{errors.jobIndustryId}</FormHelperText>}
              </FormControl>

              <FormControl fullWidth size="small" error={!!errors.jobFunctionId} required>
                <InputLabel>Chức năng công việc</InputLabel>
                <Select value={formData.jobFunctionId} onChange={handleSelectChange('jobFunctionId')} label="Chức năng công việc">
                  {jobFunctions.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </Select>
                {errors.jobFunctionId && <FormHelperText>{errors.jobFunctionId}</FormHelperText>}
              </FormControl>
            </Stack>

            <Stack direction="row" spacing={2}>
              <FormControl fullWidth size="small" error={!!errors.jobType} required>
                <InputLabel>Loại hình</InputLabel>
                <Select value={formData.jobType} onChange={handleSelectChange('jobType')} label="Loại hình">
                  {jobTypes.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </Select>
                {errors.jobType && <FormHelperText>{errors.jobType}</FormHelperText>}
              </FormControl>

              <FormControl fullWidth size="small" error={!!errors.jobExperienceLevelId} required>
                <InputLabel>Cấp bậc</InputLabel>
                <Select value={formData.jobExperienceLevelId} onChange={handleSelectChange('jobExperienceLevelId')} label="Cấp bậc">
                  {experienceLevels.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </Select>
                {errors.jobExperienceLevelId && <FormHelperText>{errors.jobExperienceLevelId}</FormHelperText>}
              </FormControl>
            </Stack>

            <Stack direction="row" spacing={2}>
              <FormControl fullWidth size="small" error={!!errors.provinceId} required>
                <InputLabel>Tỉnh/Thành phố</InputLabel>
                <Select value={formData.provinceId} onChange={handleSelectChange('provinceId')} label="Tỉnh/Thành phố">
                  {provinces.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </Select>
                {errors.provinceId && <FormHelperText>{errors.provinceId}</FormHelperText>}
              </FormControl>

              <TextField label="Địa chỉ" placeholder="Số nhà, tên đường..." value={formData.address} onChange={handleChange('address')} fullWidth size="small" />
            </Stack>

            <Stack direction="row" spacing={2} alignItems="flex-start">
              <TextField
                label="Lương tối thiểu"
                type="number"
                value={formData.salaryMin}
                onChange={handleChange('salaryMin')}
                error={!!errors.salaryMin}
                helperText={errors.salaryMin}
                required
                fullWidth
                size="small"
              />
              <TextField
                label="Lương tối đa"
                type="number"
                value={formData.salaryMax}
                onChange={handleChange('salaryMax')}
                error={!!errors.salaryMax}
                helperText={errors.salaryMax}
                required
                fullWidth
                size="small"
              />
              <FormControl sx={{ minWidth: 100 }} size="small">
                <InputLabel>Tiền tệ</InputLabel>
                <Select value={formData.currencyId} onChange={handleSelectChange('currencyId')} label="Tiền tệ">
                  {currencies.map((opt: any) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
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

            <Stack direction="row" spacing={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Hình thức ứng tuyển</InputLabel>
                <Select value={formData.applicationMethod} onChange={handleSelectChange('applicationMethod')} label="Hình thức ứng tuyển">
                  <MenuItem value="internal">Qua hệ thống</MenuItem>
                  <MenuItem value="external">Link ngoài</MenuItem>
                  <MenuItem value="email">Qua Email</MenuItem>
                </Select>
              </FormControl>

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

            {formData.applicationMethod === 'external' && (
              <TextField
                label="Trang ứng tuyển (URL)"
                placeholder="https://company.com/jobs/apply"
                value={formData.applicationUrl}
                onChange={handleChange('applicationUrl')}
                fullWidth
                size="small"
              />
            )}

            {formData.applicationMethod === 'email' && (
              <TextField
                label="Email nhận hồ sơ"
                placeholder="hr@company.com"
                value={formData.applicationEmail}
                onChange={handleChange('applicationEmail')}
                fullWidth
                size="small"
              />
            )}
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
                  <Typography variant="caption" color="text.secondary">
                    Công ty
                  </Typography>
                  <Typography variant="body2">{formData.company}</Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Tiêu đề
                  </Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {formData.title}
                  </Typography>
                </Box>
                <Stack direction="row" spacing={4}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Ngành nghề
                    </Typography>
                    <Typography variant="body2">
                      {getIndustryLabel(formData.jobIndustryId)} • {getFunctionLabel(formData.jobFunctionId)}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Địa điểm
                    </Typography>
                    <Typography variant="body2">{getProvinceLabel(formData.provinceId)}</Typography>
                  </Box>
                </Stack>
                <Stack direction="row" spacing={4}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Mức lương
                    </Typography>
                    <Typography variant="body2">
                      {formData.salaryMin}–{formData.salaryMax} {currencies.find((c: any) => c.value === formData.currencyId)?.label ?? ''}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Hạn nộp
                    </Typography>
                    <Typography variant="body2">{formData.deadline}</Typography>
                  </Box>
                </Stack>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Mô tả
                  </Typography>
                  <Box sx={{ '& p': { m: 0 }, fontSize: '0.875rem' }} dangerouslySetInnerHTML={{ __html: formData.description }} />
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Yêu cầu
                  </Typography>
                  <Box sx={{ '& p': { m: 0 }, fontSize: '0.875rem' }} dangerouslySetInnerHTML={{ __html: formData.requirements }} />
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Quyền lợi
                  </Typography>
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
          <Button onClick={handleBack} startIcon={<ArrowBack />} sx={{ textTransform: 'none', borderRadius: 2, mr: 'auto' }}>
            Quay lại
          </Button>
        )}
        <Box sx={{ flex: activeStep === 0 ? 1 : 'none' }} />
        {activeStep < STEP_LABELS.length - 1 ? (
          <Button
            variant="contained"
            onClick={handleNext}
            endIcon={<ArrowForward />}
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
            Đăng tin tuyển dụng
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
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

// ==============================|| STATUS TAB ||============================== //

interface StatusTabProps {
  count: number;
  label: string;
  selected: boolean;
  onClick: () => void;
  color?: string;
  icon?: React.ReactNode;
}

const StatusTab = ({ count, label, selected, onClick, color, icon }: StatusTabProps) => {
  const theme = useTheme();
  const activeColor = color ?? theme.palette.primary.main;

  return (
    <Paper
      elevation={0}
      onClick={onClick}
      sx={{
        flex: 1,
        minWidth: 130,
        py: 2,
        px: 2,
        cursor: 'pointer',
        borderRadius: 3,
        border: '1.5px solid',
        borderColor: selected ? activeColor : 'divider',
        bgcolor: selected ? alpha(activeColor, 0.06) : 'background.paper',
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          borderColor: selected ? activeColor : alpha(activeColor, 0.5),
          bgcolor: selected ? alpha(activeColor, 0.09) : alpha(activeColor, 0.03)
        }
      }}
    >
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between" sx={{ mb: 1 }}>
        <Typography
          variant="h3"
          sx={{
            fontWeight: 700,
            color: selected ? activeColor : 'text.primary',
            lineHeight: 1
          }}
        >
          {count}
        </Typography>
        {icon && (
          <Box
            sx={{
              p: 0.75,
              borderRadius: 1.5,
              bgcolor: selected ? alpha(activeColor, 0.15) : 'action.hover',
              color: selected ? activeColor : 'text.secondary',
              display: 'flex',
              '& svg': { fontSize: '1rem' }
            }}
          >
            {icon}
          </Box>
        )}
      </Stack>
      <Typography
        variant="caption"
        sx={{
          color: selected ? activeColor : 'text.secondary',
          fontWeight: selected ? 600 : 400,
          display: 'block',
          lineHeight: 1.3
        }}
      >
        {label}
      </Typography>
    </Paper>
  );
};

// ==============================|| JOB CARD ||============================== //

interface JobCardProps {
  job: JobListItem;
  onView: (job: JobListItem) => void;
  onEdit: (job: JobListItem) => void;
  onDuplicate: (job: JobListItem) => void;
  onDelete: (job: JobListItem) => void;
}

const JobCard = ({ job, onView, onEdit, onDuplicate, onDelete }: JobCardProps) => {
  const theme = useTheme();
  // Derive display status from isActive + deadline
  const deriveStatus = (): JobStatus => {
    if (!job.isActive) return 'draft';
    if (new Date(job.deadline) < new Date()) return 'expired';
    return 'active';
  };
  const statusKey = deriveStatus();
  const statusConfig = STATUS_MAP[statusKey];
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setMenuAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setMenuAnchorEl(null);
  };

  const formatSalary = (min: number, max: number) => {
    if (!min && !max) return 'Thỏa thuận';
    return `${min.toLocaleString()}–${max.toLocaleString()} triệu`;
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
  };

  const daysLeft = Math.ceil((new Date(job.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        transition: 'all 0.2s ease-in-out',
        cursor: 'pointer',
        '&:hover': {
          borderColor: alpha(theme.palette.primary.main, 0.35),
          boxShadow: `0 4px 20px ${alpha(theme.palette.primary.main, 0.08)}`
        }
      }}
      onClick={() => onView(job)}
    >
      <Stack direction="row" spacing={2} alignItems="flex-start">
        {/* Company Logo Avatar */}
        <Avatar
          src={job.company?.logoUrl ?? ''}
          variant="rounded"
          sx={{
            width: 52,
            height: 52,
            borderRadius: 2.5,
            bgcolor: alpha(theme.palette.primary.main, 0.1),
            color: 'primary.main',
            fontWeight: 700,
            fontSize: '1.1rem',
            border: '1px solid',
            borderColor: 'divider',
            flexShrink: 0
          }}
        >
          {job.company?.name?.charAt(0)?.toUpperCase() ?? 'J'}
        </Avatar>

        {/* Main Content */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          {/* Row 1: Title + Status + More */}
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 0.5 }}>
            <Box sx={{ flex: 1, minWidth: 0, pr: 1 }}>
              <Typography variant="h5" fontWeight={700} noWrap sx={{ mb: 0.15 }}>
                {job.title}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {job.company?.name ?? '—'}
                {job.jobIndustry?.name ? ` · ${job.jobIndustry.name}` : ''}
                {job.jobFunction?.name ? ` · ${job.jobFunction.name}` : ''}
              </Typography>
            </Box>
            <Stack direction="row" alignItems="center" spacing={0.5} sx={{ flexShrink: 0 }}>
              <Chip
                icon={statusConfig.icon as React.ReactElement}
                label={statusConfig.label}
                size="small"
                sx={{
                  color: statusConfig.color,
                  bgcolor: statusConfig.bgColor,
                  fontWeight: 600,
                  fontSize: '0.72rem',
                  height: 24,
                  '& .MuiChip-icon': { color: statusConfig.color, fontSize: 13 },
                  '& .MuiChip-label': { px: 1 }
                }}
              />
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  handleMenuOpen(e);
                }}
                sx={{ color: 'text.secondary', p: 0.5 }}
              >
                <MoreVert fontSize="small" />
              </IconButton>
              <Menu
                anchorEl={menuAnchorEl}
                open={Boolean(menuAnchorEl)}
                onClose={handleMenuClose}
                onClick={(e) => e.stopPropagation()}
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
            </Stack>
          </Stack>

          {/* Row 2: Meta info pills */}
          <Stack direction="row" spacing={2} sx={{ mt: 1.25 }} flexWrap="wrap">
            <Stack direction="row" spacing={0.5} alignItems="center">
              <LocationOn sx={{ fontSize: 15, color: 'text.secondary' }} />
              <Typography variant="caption" color="text.secondary">
                {job.location?.province?.name ?? 'Không xác định'}
              </Typography>
            </Stack>
            <Stack direction="row" spacing={0.5} alignItems="center">
              <AttachMoney sx={{ fontSize: 15, color: 'text.secondary' }} />
              <Typography variant="caption" color="text.secondary">
                {formatSalary(job.salary?.min ?? 0, job.salary?.max ?? 0)}
              </Typography>
            </Stack>
            <Stack direction="row" spacing={0.5} alignItems="center">
              <CalendarToday sx={{ fontSize: 13, color: 'text.secondary' }} />
              <Typography
                variant="caption"
                color={daysLeft < 0 ? 'error.main' : daysLeft <= 3 ? 'warning.main' : 'text.secondary'}
                fontWeight={daysLeft >= 0 && daysLeft <= 3 ? 600 : 400}
              >
                {daysLeft < 0
                  ? `Đã hết hạn ${Math.abs(daysLeft)} ngày`
                  : daysLeft === 0
                    ? 'Hết hạn hôm nay'
                    : `Còn ${daysLeft} ngày (${formatDate(job.deadline)})`}
              </Typography>
            </Stack>
            <Stack direction="row" spacing={0.5} alignItems="center">
              <PeopleAlt sx={{ fontSize: 14, color: 'primary.main' }} />
              <Typography variant="caption" fontWeight={600} color="primary.main">
                {job.applyCount ?? 0}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                ứng viên
              </Typography>
            </Stack>
          </Stack>
        </Box>
      </Stack>
    </Paper>
  );
};

// ==============================|| JOB CARD SKELETON ||============================== //

const JobCardSkeleton = () => (
  <Paper elevation={0} sx={{ p: 2.5, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
    <Stack direction="row" spacing={2} alignItems="flex-start">
      <Skeleton variant="rounded" width={52} height={52} sx={{ borderRadius: 2.5, flexShrink: 0 }} />
      <Box sx={{ flex: 1 }}>
        <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
          <Box sx={{ flex: 1 }}>
            <Skeleton variant="text" width="55%" height={24} />
            <Skeleton variant="text" width="35%" height={16} />
          </Box>
          <Skeleton variant="rounded" width={100} height={24} sx={{ borderRadius: 10 }} />
        </Stack>
        <Stack direction="row" spacing={2} sx={{ mt: 1.25 }}>
          <Skeleton variant="text" width={80} height={20} />
          <Skeleton variant="text" width={80} height={20} />
          <Skeleton variant="text" width={120} height={20} />
          <Skeleton variant="text" width={80} height={20} />
        </Stack>
      </Box>
    </Stack>
  </Paper>
);

// ==============================|| JOBS PAGE ||============================== //

const Jobs = () => {
  const theme = useTheme();
  const navigate = useNavigate();

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<JobStatus | 'all'>('all');
  const [selectedStatusTab, setSelectedStatusTab] = useState<JobStatus | 'all'>('all');

  // Dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [jobToDelete, setJobToDelete] = useState<JobListItem | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  // Snackbar state
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' });
  const showSnackbar = (message: string, severity: 'success' | 'error') => setSnackbar({ open: true, message, severity });

  // API filter params
  const filterParams: JobFilterParams = {
    page: 1,
    limit: 20,
    search: searchQuery || undefined,
    status: selectedStatusTab !== 'all' ? selectedStatusTab : undefined
  };

  // ── API hooks ────────────────────────────────────────────────────────────
  const { data: jobsData, isLoading: isLoadingJobs } = useJobs(filterParams);
  const { data: statusCounts, isLoading: isLoadingCounts } = useJobStatusCounts();
  const deleteJobMutation = useDeleteJob();
  const duplicateJobMutation = useDuplicateJob();
  const createJobMutation = useCreateJob();

  const jobs = jobsData?.jobs ?? [];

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

  const handleViewJob = useCallback(
    (job: JobListItem) => {
      navigate(`/hr/jobs/${job.id}`);
    },
    [navigate]
  );

  const handleEditJob = useCallback((job: JobListItem) => {
    // TODO: Navigate to job edit page
    console.log('Edit job:', job.id);
  }, []);

  const handleDuplicateJob = useCallback(
    (job: JobListItem) => {
      duplicateJobMutation.mutate(job.id);
    },
    [duplicateJobMutation]
  );

  const handleDeleteClick = useCallback((job: JobListItem) => {
    setJobToDelete(job);
    setDeleteDialogOpen(true);
  }, []);

  const handleDeleteConfirm = useCallback(() => {
    if (jobToDelete) {
      deleteJobMutation.mutate(jobToDelete.id);
    }
    setDeleteDialogOpen(false);
    setJobToDelete(null);
  }, [jobToDelete, deleteJobMutation]);

  const handleDeleteCancel = useCallback(() => {
    setDeleteDialogOpen(false);
    setJobToDelete(null);
  }, []);

  const handleCreateJob = useCallback(
    (formData: CreateJobFormData) => {
      // Build a clean payload — omit empty optional strings so @IsUrl/@IsEmail don't reject them
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const payload: Record<string, any> = {
        company: formData.company || undefined,
        title: formData.title,
        jobIndustryId: formData.jobIndustryId,
        jobFunctionId: formData.jobFunctionId,
        jobExperienceLevelId: formData.jobExperienceLevelId,
        jobType: formData.jobType,
        address: formData.address || undefined,
        provinceId: formData.provinceId,
        salaryMin: Number(formData.salaryMin),
        salaryMax: Number(formData.salaryMax),
        currencyId: formData.currencyId,
        description: formData.description,
        requirements: formData.requirements,
        benefits: formData.benefits,
        applicationMethod: formData.applicationMethod,
        applicationUrl: formData.applicationUrl || undefined,
        applicationEmail: formData.applicationEmail || undefined,
        deadline: formData.deadline
      };
      setCreateDialogOpen(false);
      createJobMutation.mutate(payload as any, {
        onSuccess: () => {
          showSnackbar('Tạo tin tuyển dụng thành công!', 'success');
        },
        onError: (err: any) => {
          const responseErrors = err?.response?.data?.errors;
          if (Array.isArray(responseErrors) && responseErrors.length > 0) {
            const detail = responseErrors.map((e: any) => e.message).join(' • ');
            showSnackbar(`Lỗi: ${detail}`, 'error');
          } else {
            const message = err?.response?.data?.message ?? 'Có lỗi xảy ra. Vui lòng thử lại.';
            showSnackbar(message, 'error');
          }
        }
      });
    },
    [createJobMutation, showSnackbar]
  );

  // ── Status tabs config ──────────────────────────────────────────────────
  const statusTabs: { key: JobStatus | 'all'; label: string; color?: string; icon?: React.ReactNode }[] = [
    { key: 'all', label: 'Tất cả', color: '#6366f1', icon: <WorkOutline sx={{ fontSize: 16 }} /> },
    { key: 'active', label: 'Đang hoạt động', color: '#16a34a', icon: <CheckCircle sx={{ fontSize: 16 }} /> },
    { key: 'pending', label: 'Chờ duyệt', color: '#d97706', icon: <HourglassEmpty sx={{ fontSize: 16 }} /> },
    { key: 'expired', label: 'Hết hạn', color: '#dc2626', icon: <Block sx={{ fontSize: 16 }} /> },
    { key: 'draft', label: 'Nháp', color: '#6b7280', icon: <DraftsOutlined sx={{ fontSize: 16 }} /> }
  ];

  return (
    <Box>
      {/* ── Page Header ─────────────────────────────────────────────────── */}
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h3" fontWeight={700}>
            Quản lý Việc làm
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Tạo và quản lý các tin tuyển dụng của bạn
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setCreateDialogOpen(true)}
          sx={{
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 600,
            px: 3,
            py: 1.2,
            boxShadow: 'none',
            '&:hover': { boxShadow: 'none' }
          }}
        >
          Tạo tin mới
        </Button>
      </Stack>

      {/* ── Search & Filters ────────────────────────────────────────────── */}
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: 3 }}>
        {/* Search Input */}
        <Paper
          elevation={0}
          sx={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            px: 2,
            py: 0.5,
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'divider',
            '&:focus-within': {
              borderColor: 'primary.main',
              boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.15)}`
            }
          }}
        >
          <Search sx={{ color: 'text.secondary', mr: 1 }} />
          <InputBase
            fullWidth
            placeholder="Tìm kiếm theo tiêu đề, ngành nghề..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ fontSize: '0.95rem' }}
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
            }
          }}
        >
          <MenuItem value="all">Tất cả trạng thái</MenuItem>
          <MenuItem value="active">Đang hoạt động</MenuItem>
          <MenuItem value="pending">Chờ duyệt</MenuItem>
          <MenuItem value="expired">Hết hạn</MenuItem>
          <MenuItem value="draft">Nháp</MenuItem>
        </Select>

        {/* Advanced Filter Button */}
        <Button
          variant="outlined"
          startIcon={<Tune />}
          sx={{
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 600,
            px: 3,
            borderColor: 'divider',
            color: 'text.primary',
            '&:hover': {
              borderColor: 'primary.main',
              bgcolor: alpha(theme.palette.primary.main, 0.04)
            }
          }}
        >
          Lọc nâng cao
        </Button>
      </Stack>

      {/* ── Status Summary Tabs ─────────────────────────────────────────── */}
      <Stack direction="row" spacing={2} sx={{ mb: 3, overflowX: 'auto', pb: 0.5 }}>
        {isLoadingCounts
          ? statusTabs.map((tab) => (
              <Skeleton key={tab.key} variant="rounded" sx={{ flex: 1, minWidth: 140, height: 80, borderRadius: 3 }} />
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
          // Empty state
          <Paper
            elevation={0}
            sx={{
              p: 6,
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              textAlign: 'center'
            }}
          >
            <Typography variant="h5" color="text.secondary" gutterBottom>
              Không tìm thấy việc làm nào
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {searchQuery ? `Không có kết quả phù hợp với "${searchQuery}"` : 'Chưa có việc làm nào trong danh mục này'}
            </Typography>
          </Paper>
        ) : (
          // Job cards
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
      <CreateJobDialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} onSubmit={handleCreateJob} />

      {/* ── Delete Confirmation Dialog ──────────────────────────────────── */}
      <Dialog open={deleteDialogOpen} onClose={handleDeleteCancel} PaperProps={{ sx: { borderRadius: 3, minWidth: 400 } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>Xác nhận xóa</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Bạn có chắc chắn muốn xóa tin tuyển dụng <strong>{jobToDelete?.title}</strong> không? Hành động này không thể hoàn tác.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleDeleteCancel} sx={{ textTransform: 'none', borderRadius: 2 }}>
            Hủy
          </Button>
          <Button onClick={handleDeleteConfirm} variant="contained" color="error" sx={{ textTransform: 'none', borderRadius: 2 }}>
            Xóa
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
