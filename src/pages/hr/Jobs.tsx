import { useState, useCallback, useEffect } from 'react';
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
              <FormControl fullWidth size="small" error={!!errors.category} required>
                <InputLabel>Ngành nghề cấp 1</InputLabel>
                <Select value={formData.category} onChange={handleSelectChange('category')} label="Ngành nghề cấp 1">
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
                <Select value={formData.subCategory} onChange={handleSelectChange('subCategory')} label="Ngành nghề cấp 2">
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
                      {getCategoryLabel(formData.category)} • {getSubCategoryLabel(formData.category, formData.subCategory)}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Địa điểm
                    </Typography>
                    <Typography variant="body2">{getLocationLabel(formData.location)}</Typography>
                  </Box>
                </Stack>
                <Stack direction="row" spacing={4}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Mức lương
                    </Typography>
                    <Typography variant="body2">{formData.salary} triệu VNĐ</Typography>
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
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      createJobMutation.mutate(formData as any);
      setCreateDialogOpen(false);
    },
    [createJobMutation]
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
    </Box>
  );
};

export default Jobs;
