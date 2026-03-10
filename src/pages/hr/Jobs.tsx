import { useState, useCallback, useEffect } from 'react';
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
  Add,
  Close,
  ArrowBack,
  ArrowForward
} from '@mui/icons-material';

import { jwtDecode } from 'jwt-decode';
import type { Job, JobStatus, JobFilterParams } from 'types';
import { useJobs, useJobStatusCounts, useDeleteJob, useDuplicateJob, useCreateJob } from 'services/jobService';
import { useAppSelector } from 'redux/hooks';
import RichTextEditor, { isRichTextEmpty } from 'components/third-party/RichTextEditor';

// ==============================|| CATEGORY OPTIONS ||============================== //

const CATEGORY_OPTIONS = [
  { value: 'cntt', label: 'Công nghệ thông tin' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'thiet-ke', label: 'Thiết kế' },
  { value: 'kinh-doanh', label: 'Kinh doanh' },
  { value: 'ke-toan', label: 'Kế toán - Tài chính' },
  { value: 'nhan-su', label: 'Nhân sự' },
  { value: 'hanh-chinh', label: 'Hành chính - Văn phòng' },
  { value: 'khac', label: 'Khác' }
];

const SUB_CATEGORY_MAP: Record<string, { value: string; label: string }[]> = {
  cntt: [
    { value: 'web', label: 'Phát triển Web' },
    { value: 'mobile', label: 'Phát triển Mobile' },
    { value: 'data', label: 'Phân tích dữ liệu' },
    { value: 'devops', label: 'DevOps' },
    { value: 'qa', label: 'Kiểm thử phần mềm' }
  ],
  marketing: [
    { value: 'digital', label: 'Digital Marketing' },
    { value: 'content', label: 'Content Marketing' },
    { value: 'seo', label: 'SEO/SEM' },
    { value: 'brand', label: 'Brand Marketing' }
  ],
  'thiet-ke': [
    { value: 'uiux', label: 'UI/UX' },
    { value: 'graphic', label: 'Graphic Design' },
    { value: 'product', label: 'Product Design' }
  ],
  'kinh-doanh': [
    { value: 'sales', label: 'Sales' },
    { value: 'bd', label: 'Phát triển kinh doanh' },
    { value: 'account', label: 'Account Management' }
  ],
  'ke-toan': [
    { value: 'ke-toan', label: 'Kế toán' },
    { value: 'tai-chinh', label: 'Tài chính' },
    { value: 'kiem-toan', label: 'Kiểm toán' }
  ],
  'nhan-su': [
    { value: 'tuyen-dung', label: 'Tuyển dụng' },
    { value: 'dao-tao', label: 'Đào tạo & Phát triển' },
    { value: 'c-b', label: 'C&B' }
  ],
  'hanh-chinh': [
    { value: 'van-phong', label: 'Văn phòng' },
    { value: 'thu-ky', label: 'Thư ký' }
  ],
  khac: [{ value: 'khac', label: 'Khác' }]
};

const LOCATION_OPTIONS = [
  { value: 'ha-noi', label: 'Hà Nội' },
  { value: 'hcm', label: 'Hồ Chí Minh' },
  { value: 'da-nang', label: 'Đà Nẵng' },
  { value: 'hai-phong', label: 'Hải Phòng' },
  { value: 'can-tho', label: 'Cần Thơ' },
  { value: 'remote', label: 'Remote' },
  { value: 'khac', label: 'Khác' }
];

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
  // Step 1: Thông tin cơ bản
  company: string;
  title: string;
  category: string;
  subCategory: string;
  location: string;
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
  category: '',
  subCategory: '',
  location: '',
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
  onSubmit: (data: CreateJobFormData) => void;
}

const CreateJobDialog = ({ open, onClose, onSubmit }: CreateJobDialogProps) => {
  const theme = useTheme();
  const accessToken = useAppSelector((state) => state.adminAuth.accessToken);
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState<CreateJobFormData>(INITIAL_FORM_DATA);
  const [errors, setErrors] = useState<Partial<Record<keyof CreateJobFormData, string>>>({}); 

  // Auto-detect company from HR email in JWT token
  useEffect(() => {
    if (open && accessToken) {
      try {
        const decoded = jwtDecode<{ email?: string }>(accessToken);
        if (decoded.email) {
          const company = extractCompanyFromEmail(decoded.email);
          setFormData((prev) => ({ ...prev, company }));
        }
      } catch {
        // ignore decode errors
      }
    }
  }, [open, accessToken]);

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
      if (!formData.title.trim()) newErrors.title = 'Vui lòng nhập tiêu đề';
      if (!formData.category) newErrors.category = 'Vui lòng chọn ngành nghề';
      if (!formData.subCategory) newErrors.subCategory = 'Vui lòng chọn chuyên môn';
      if (!formData.location) newErrors.location = 'Vui lòng chọn địa điểm';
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

  const getCategoryLabel = (value: string) => CATEGORY_OPTIONS.find((c) => c.value === value)?.label ?? value;
  const getSubCategoryLabel = (cat: string, value: string) => SUB_CATEGORY_MAP[cat]?.find((s) => s.value === value)?.label ?? value;
  const getLocationLabel = (value: string) => LOCATION_OPTIONS.find((l) => l.value === value)?.label ?? value;

  const subCategories = SUB_CATEGORY_MAP[formData.category] ?? [];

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
        <Typography variant="h5" fontWeight={700}>
          Tạo tin tuyển dụng mới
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

            <Stack direction="row" spacing={2}>
              <FormControl fullWidth size="small" error={!!errors.category} required>
                <InputLabel>Ngành nghề cấp 1</InputLabel>
                <Select
                  value={formData.category}
                  onChange={handleSelectChange('category')}
                  label="Ngành nghề cấp 1"
                >
                  {CATEGORY_OPTIONS.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </Select>
                {errors.category && <FormHelperText>{errors.category}</FormHelperText>}
              </FormControl>

              <FormControl fullWidth size="small" error={!!errors.subCategory} required disabled={!formData.category}>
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
                <Select value={formData.location} onChange={handleSelectChange('location')} label="Địa điểm">
                  {LOCATION_OPTIONS.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </Select>
                {errors.location && <FormHelperText>{errors.location}</FormHelperText>}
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
                    <Typography variant="caption" color="text.secondary">Ngành nghề</Typography>
                    <Typography variant="body2">{getCategoryLabel(formData.category)} • {getSubCategoryLabel(formData.category, formData.subCategory)}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Địa điểm</Typography>
                    <Typography variant="body2">{getLocationLabel(formData.location)}</Typography>
                  </Box>
                </Stack>
                <Stack direction="row" spacing={4}>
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

// ==============================|| MOCK DATA (remove when API is ready) ||============================== //

const MOCK_JOBS: Job[] = [
  {
    id: '1',
    title: 'Frontend Developer Intern',
    category: 'Công nghệ thông tin',
    subCategory: 'Phát triển Web',
    location: 'Hà Nội',
    salaryMin: 8,
    salaryMax: 12,
    deadline: '2025-02-14',
    status: 'active',
    views: 1245,
    applicants: 87,
    createdAt: '2025-01-10'
  },
  {
    id: '2',
    title: 'Marketing Assistant',
    category: 'Marketing',
    subCategory: 'Digital Marketing',
    location: 'Hồ Chí Minh',
    salaryMin: 7,
    salaryMax: 10,
    deadline: '2025-02-19',
    status: 'active',
    views: 892,
    applicants: 64,
    createdAt: '2025-01-12'
  },
  {
    id: '3',
    title: 'Data Analyst Intern',
    category: 'Công nghệ thông tin',
    subCategory: 'Phân tích dữ liệu',
    location: 'Hà Nội',
    salaryMin: 10,
    salaryMax: 15,
    deadline: '2025-02-28',
    status: 'active',
    views: 756,
    applicants: 43,
    createdAt: '2025-01-15'
  },
  {
    id: '4',
    title: 'UI/UX Design Intern',
    category: 'Thiết kế',
    subCategory: 'UI/UX',
    location: 'Đà Nẵng',
    salaryMin: 6,
    salaryMax: 9,
    deadline: '2025-03-01',
    status: 'pending',
    views: 320,
    applicants: 18,
    createdAt: '2025-01-20'
  },
  {
    id: '5',
    title: 'Business Development Executive',
    category: 'Kinh doanh',
    subCategory: 'Phát triển kinh doanh',
    location: 'Hồ Chí Minh',
    salaryMin: 12,
    salaryMax: 18,
    deadline: '2025-01-15',
    status: 'expired',
    views: 2100,
    applicants: 156,
    createdAt: '2024-12-01'
  }
];

const MOCK_STATUS_COUNTS = {
  all: 5,
  active: 3,
  pending: 1,
  expired: 1,
  draft: 0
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
  const statusConfig = STATUS_MAP[job.status];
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
    const date = new Date(dateStr);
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
            {job.category} • {job.subCategory}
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
            {job.location}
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
            {job.views.toLocaleString()}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            lượt xem
          </Typography>
        </Stack>
        <Stack direction="row" spacing={0.5} alignItems="center">
          <PeopleAlt sx={{ fontSize: 18, color: 'primary.main' }} />
          <Typography variant="body2" fontWeight={600} color="primary.main">
            {job.applicants}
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

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<JobStatus | 'all'>('all');
  const [selectedStatusTab, setSelectedStatusTab] = useState<JobStatus | 'all'>('all');

  // Dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [jobToDelete, setJobToDelete] = useState<Job | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  // API filter params
  const _filterParams: JobFilterParams = {
    page: 1,
    limit: 20,
    search: searchQuery || undefined,
    status: selectedStatusTab !== 'all' ? selectedStatusTab : undefined
  };

  // ── API hooks (uncomment khi có backend) ────────────────────────────────
  // const { data: jobsData, isLoading: isLoadingJobs } = useJobs(_filterParams);
  // const { data: statusCounts, isLoading: isLoadingCounts } = useJobStatusCounts();
  // const deleteJobMutation = useDeleteJob();
  // const duplicateJobMutation = useDuplicateJob();
  const createJobMutation = useCreateJob();

  // ── Mock data (xóa khi có API thật) ─────────────────────────────────────
  const isLoadingJobs = false;
  const isLoadingCounts = false;
  const statusCounts = MOCK_STATUS_COUNTS;

  // Filter mock data theo status tab & search
  const filteredJobs = MOCK_JOBS.filter((job) => {
    const matchesStatus = selectedStatusTab === 'all' || job.status === selectedStatusTab;
    const matchesSearch =
      !searchQuery ||
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.subCategory.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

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
    // TODO: Navigate to job detail page
    console.log('View job:', job.id);
  }, []);

  const handleEditJob = useCallback((job: Job) => {
    // TODO: Navigate to job edit page
    console.log('Edit job:', job.id);
  }, []);

  const handleDuplicateJob = useCallback((job: Job) => {
    // TODO: Call duplicateJobMutation.mutate(job.id)
    console.log('Duplicate job:', job.id);
  }, []);

  const handleDeleteClick = useCallback((job: Job) => {
    setJobToDelete(job);
    setDeleteDialogOpen(true);
  }, []);

  const handleDeleteConfirm = useCallback(() => {
    if (jobToDelete) {
      // TODO: Call deleteJobMutation.mutate(jobToDelete.id)
      console.log('Delete job:', jobToDelete.id);
    }
    setDeleteDialogOpen(false);
    setJobToDelete(null);
  }, [jobToDelete]);

  const handleDeleteCancel = useCallback(() => {
    setDeleteDialogOpen(false);
    setJobToDelete(null);
  }, []);

  const handleCreateJob = useCallback((formData: CreateJobFormData) => {
    createJobMutation.mutate({
      company: formData.company,
      title: formData.title,
      description: formData.description,
      requirements: formData.requirements,
      benefits: formData.benefits,
      deadline: formData.deadline,
      category: formData.category,
      subCategory: formData.subCategory,
      location: formData.location,
      salary: formData.salary,
    } as any);
    setCreateDialogOpen(false);
  }, [createJobMutation]);

  // ── Status tabs config ──────────────────────────────────────────────────
  const statusTabs: { key: JobStatus | 'all'; label: string }[] = [
    { key: 'all', label: 'Tất cả' },
    { key: 'active', label: 'Đang hoạt động' },
    { key: 'pending', label: 'Chờ duyệt' },
    { key: 'expired', label: 'Hết hạn' },
    { key: 'draft', label: 'Nháp' }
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
              />
            ))}
      </Stack>

      {/* ── Job List ────────────────────────────────────────────────────── */}
      <Stack spacing={2}>
        {isLoadingJobs ? (
          // Loading skeletons
          Array.from({ length: 3 }).map((_, index) => <JobCardSkeleton key={index} />)
        ) : filteredJobs.length === 0 ? (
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
              {searchQuery
                ? `Không có kết quả phù hợp với "${searchQuery}"`
                : 'Chưa có việc làm nào trong danh mục này'}
            </Typography>
          </Paper>
        ) : (
          // Job cards
          filteredJobs.map((job) => (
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
    </Box>
  );
};

export default Jobs;
