/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Box,
  Typography,
  Grid,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  ListItemText,
  OutlinedInput,
  Stack,
  FormControlLabel,
  Switch,
  InputAdornment,
  Chip,
  Divider,
  Alert,
  IconButton
} from '@mui/material';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import MainCard from 'components/cards/MainCard';
import { Save, AttachMoney, School, CalendarToday } from '@mui/icons-material';
import { notifyError, notifySuccess } from 'utils/notification';
import {
  useCreateScholarship,
  useScholarship,
  useUpdateScholarship,
  useScholarshipRequirements,
  useScholarshipDocuments,
  useCreateScholarshipRequirement,
  useUpdateScholarshipRequirement,
  useDeleteScholarshipRequirement,
  useCreateScholarshipDocument,
  useUpdateScholarshipDocument,
  useDeleteScholarshipDocument,
  useUploadImage
} from 'services/scholarshipService';
import { CloudUpload, Delete } from '@mui/icons-material';
import {
  LEVEL_SELECT_OPTIONS,
  GPA_SCALE_OPTIONS,
  MAJOR_SELECT_OPTIONS,
  STRICT_DOCUMENT_TYPE_OPTIONS,
  UNIVERSITY_SELECT_OPTIONS
} from './scholarshipFormOptions';

import type { Scholarship, ScholarshipRequirement, ScholarshipDocument } from 'types';
import { useSponsorOrganization } from './useSponsorOrganization';

interface ScholarshipFormData {
  name: string;
  description: string;
  provider: string;
  amount: string;
  numberOfAwards: string;
  level: string[];
  targetMajors: string[];
  targetUniversities: string[];
  gpaRequirement: string;
  gpaScale: string;
  startDate: string;
  endDate: string;
  resultAnnouncementDate: string;
  isRecurring: boolean;
  recurringType: string;
  requirements: string;
  benefits: string;
  contactEmail: string;
  contactPersonName: string;
  contactPhone: string;
  officialWebsite: string;
  imageUrl: string;
  categoryId: string;
}

interface RequirementFormItem {
  id?: string;
  title: string;
  description: string;
  isRequired: boolean;
  sortOrder: number;
  isRemoved?: boolean;
}

interface DocumentFormItem {
  id?: string;
  documentName: string;
  documentType: string;
  strictFileType: boolean;
  isRequired: boolean;
  maxFileSizeMb: string;
  sampleUrl: string;
  isRemoved?: boolean;
}

const splitTextList = (value?: string | string[] | null): string[] => {
  if (Array.isArray(value)) {
    return value.map((item) => item.trim()).filter(Boolean);
  }
  if (!value) return [];
  return value
    .split(/[\n;,]+/)
    .map((item) => item.trim())
    .filter(Boolean);
};

export default function CreateScholarship() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const hydratedScholarshipIdRef = useRef<string | null>(null);
  const { providerId, providerName, isResolvingProviderId } = useSponsorOrganization();

  const { data: scholarshipDetail, isLoading: isDetailLoading } = useScholarship(id);
  const { data: scholarshipRequirements } = useScholarshipRequirements(id);
  const { data: scholarshipDocuments } = useScholarshipDocuments(id);
  const createScholarship = useCreateScholarship();
  const updateScholarship = useUpdateScholarship();
  const createRequirement = useCreateScholarshipRequirement();
  const updateRequirement = useUpdateScholarshipRequirement();
  const deleteRequirement = useDeleteScholarshipRequirement();
  const createDocument = useCreateScholarshipDocument();
  const updateDocument = useUpdateScholarshipDocument();
  const deleteDocument = useDeleteScholarshipDocument();
  const uploadImage = useUploadImage();
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const [formData, setFormData] = useState<ScholarshipFormData>({
    name: 'Học bổng Tài năng Công nghệ TPBank 2026',
    description: 'Học bổng dành cho sinh viên có thành tích học tập tốt, định hướng nghề nghiệp rõ ràng và có dự án thực tế.',
    provider: 'TPBank Foundation for Future Leaders',
    amount: '24000000',
    numberOfAwards: '10',
    level: ['all'],
    targetMajors: ['all'],
    targetUniversities: ['all'],
    gpaRequirement: '3.0',
    gpaScale: '4',
    startDate: '2026-07-05',
    endDate: '2026-08-11',
    resultAnnouncementDate: '2026-08-26',
    isRecurring: false,
    recurringType: '',
    requirements: 'GPA từ 3.0/4.0 trở lên; Có ít nhất 1 dự án thực tế',
    benefits: 'Hỗ trợ học phí, mentoring 1-1, ưu tiên thực tập',
    contactEmail: 'tpbank.foundation@s360.vn',
    contactPersonName: '',
    contactPhone: '028-7300-0000',
    officialWebsite: 'https://tpbankfoundation.student360.vn',
    imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSeI_rFtg27FYlZuaBRUPuiWrUOqAYqmkKtMoF_IQsnOQ&s=10',
    categoryId: ''
  });

  const [requirements, setRequirements] = useState<RequirementFormItem[]>([
    {
      title: 'Bảng điểm',
      description: 'Bảng điểm học kỳ gần nhất',
      isRequired: true,
      sortOrder: 1
    },
    {
      title: 'Thư giới thiệu',
      description: 'Thư giới thiệu từ giảng viên hoặc cố vấn học tập',
      isRequired: false,
      sortOrder: 2
    }
  ]);

  const [documents, setDocuments] = useState<DocumentFormItem[]>([
    {
      documentName: 'CV',
      documentType: 'other',
      strictFileType: false,
      isRequired: true,
      maxFileSizeMb: '5',
      sampleUrl: ''
    },
    {
      documentName: 'Bảng điểm',
      documentType: 'other',
      strictFileType: false,
      isRequired: true,
      maxFileSizeMb: '10',
      sampleUrl: ''
    }
  ]);

  useEffect(() => {
    hydratedScholarshipIdRef.current = null;
  }, [id]);

  useEffect(() => {
    if (!scholarshipDetail) {
      return;
    }

    if (scholarshipDetail.id && hydratedScholarshipIdRef.current === scholarshipDetail.id) {
      return;
    }

    const toInputDate = (value?: string) => {
      if (!value) return '';
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return '';
      return date.toISOString().split('T')[0];
    };

    const normalizeContact = (value?: string) => {
      if (!value) {
        return { contactPersonName: '', contactPhone: '' };
      }

      const [rawName, rawPhone] = value.split('|').map((item) => item.trim());
      if (rawPhone) {
        return { contactPersonName: rawName || '', contactPhone: rawPhone };
      }

      return { contactPersonName: '', contactPhone: value };
    };

    const normalizedContact = normalizeContact(scholarshipDetail.contactPhone);

    const normalizeLevel = (value?: string) => {
      if (!value) {
        return ['all'];
      }
      const levels = value
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
      return levels.length ? levels : ['all'];
    };

    const normalizeTargetList = (values?: string[] | string | null) => {
      const normalized = (Array.isArray(values) ? values : typeof values === 'string' ? values.split(',') : [])
        .map((item) => item.trim())
        .filter(Boolean);

      if (!normalized.length) {
        return ['all'];
      }

      if (normalized.some((item) => item.toLowerCase() === 'all')) {
        return ['all'];
      }

      return normalized;
    };

    setFormData({
      name: scholarshipDetail.name || '',
      description: scholarshipDetail.description || '',
      provider: scholarshipDetail.provider || '',
      amount: scholarshipDetail.amount ? String(scholarshipDetail.amount) : '',
      numberOfAwards: scholarshipDetail.quantity ? String(scholarshipDetail.quantity) : '',
      level: normalizeLevel(scholarshipDetail.level),
      targetMajors: normalizeTargetList(scholarshipDetail.targetMajors),
      targetUniversities: normalizeTargetList(scholarshipDetail.targetUniversities),
      gpaRequirement: scholarshipDetail.minimumGpa ? String(scholarshipDetail.minimumGpa) : '',
      gpaScale: scholarshipDetail.minimumGpaScale && Number(scholarshipDetail.minimumGpaScale) === 10 ? '10' : '4',
      startDate: scholarshipDetail.startDate ? scholarshipDetail.startDate.substring(0, 10) : toInputDate(scholarshipDetail.createdAt),
      endDate: toInputDate(scholarshipDetail.applicationDeadline),
      resultAnnouncementDate: toInputDate(scholarshipDetail.resultAnnouncementDate),
      isRecurring: scholarshipDetail.isRecurring || false,
      recurringType: scholarshipDetail.recurringType || '',
      requirements: scholarshipDetail.eligibilityCriteria || '',
      benefits: splitTextList(scholarshipDetail.benefits).join(', '),
      contactEmail: scholarshipDetail.contactEmail || '',
      contactPersonName: normalizedContact.contactPersonName,
      contactPhone: normalizedContact.contactPhone,
      officialWebsite: scholarshipDetail.officialWebsite || '',
      imageUrl: scholarshipDetail.image || '',
      categoryId: scholarshipDetail.categoryId || ''
    });
    hydratedScholarshipIdRef.current = scholarshipDetail.id || null;
  }, [scholarshipDetail]);

  useEffect(() => {
    if (scholarshipRequirements) {
      const mapped = scholarshipRequirements.map((item) => ({
        id: item.id,
        title: item.title,
        description: item.description || '',
        isRequired: Boolean(item.isRequired),
        sortOrder: item.sortOrder || 0
      }));
      setRequirements(mapped);
    }
  }, [scholarshipRequirements]);

  useEffect(() => {
    if (scholarshipDocuments) {
      const mapped = scholarshipDocuments.map((item) => ({
        id: item.id,
        documentName: item.documentName,
        documentType: item.documentType || 'other',
        strictFileType: (item.documentType || 'other') !== 'other',
        isRequired: Boolean(item.isRequired),
        maxFileSizeMb: item.maxFileSizeMb ? String(item.maxFileSizeMb) : '',
        sampleUrl: item.sampleUrl || ''
      }));
      setDocuments(mapped);
    }
  }, [scholarshipDocuments]);

  useEffect(() => {
    if (isEditMode || !providerName) {
      return;
    }

    setFormData((prev) => ({
      ...prev,
      provider: providerName
    }));
  }, [isEditMode, providerName]);

  const handleChange = (field: keyof ScholarshipFormData) => (event: any) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setFormData({ ...formData, [field]: value });
  };

  const handleMultiSelectChange = (field: 'targetMajors' | 'targetUniversities') => (event: any) => {
    const { value } = event.target;
    const selected = (typeof value === 'string' ? value.split(',') : value).filter(Boolean);

    let normalized = selected;
    if (normalized.includes('all') && normalized.length > 1) {
      const wasAllSelected = formData[field].includes('all');
      normalized = wasAllSelected ? normalized.filter((item: string) => item !== 'all') : ['all'];
    }

    setFormData((prev) => ({
      ...prev,
      [field]: normalized.length ? normalized : ['all']
    }));
  };

  const handleLevelChange = (event: any) => {
    const value = typeof event.target.value === 'string' ? event.target.value.split(',') : event.target.value;

    const picked = (value as string[]).filter(Boolean);
    let normalized = picked;

    if (normalized.includes('all') && normalized.length > 1) {
      const wasAllSelected = formData.level.includes('all');
      normalized = wasAllSelected ? normalized.filter((item) => item !== 'all') : ['all'];
    }

    setFormData((prev) => ({
      ...prev,
      level: normalized.length ? normalized : ['all']
    }));
  };

  const handleGpaScaleChange = (event: any) => {
    const nextScale = String(event.target.value) === '10' ? '10' : '4';
    const maxValue = nextScale === '10' ? 10 : 4;

    setFormData((prev) => {
      const currentGpa = prev.gpaRequirement ? Number(prev.gpaRequirement) : undefined;
      return {
        ...prev,
        gpaScale: nextScale,
        gpaRequirement: currentGpa !== undefined && !Number.isNaN(currentGpa) && currentGpa > maxValue ? '' : prev.gpaRequirement
      };
    });
  };

  const payload = useMemo((): Record<string, unknown> => {
    const sanitizeTargetList = (values: string[]) => {
      const normalized = values.map((item) => item.trim()).filter(Boolean);

      if (!normalized.length || normalized.some((item) => item.toLowerCase() === 'all')) {
        return isEditMode ? [] : undefined;
      }

      return normalized;
    };

    const targetMajors = sanitizeTargetList(formData.targetMajors);
    const targetUniversities = sanitizeTargetList(formData.targetUniversities);

    const normalizedContactPhone =
      formData.contactPersonName.trim() && formData.contactPhone.trim()
        ? `${formData.contactPersonName.trim()} | ${formData.contactPhone.trim()}`
        : formData.contactPhone.trim() || formData.contactPersonName.trim() || undefined;

    const selectedLevels = formData.level.filter(Boolean);
    const serializedLevel = selectedLevels.includes('all') ? 'all' : selectedLevels.join(',') || undefined;

    return {
      name: formData.name,
      description: formData.description,
      provider: formData.provider,
      providerId: providerId || undefined,
      amount: formData.amount ? Number(formData.amount) : undefined,
      currency: 'VND',
      quantity: formData.numberOfAwards ? Number(formData.numberOfAwards) : undefined,
      minimumGpa: formData.gpaRequirement ? Number(formData.gpaRequirement) : undefined,
      minimumGpaScale: Number(formData.gpaScale || 4) === 10 ? 10 : 4,
      applicationDeadline: formData.endDate || undefined,
      resultAnnouncementDate: formData.resultAnnouncementDate || undefined,
      eligibilityCriteria: formData.requirements || undefined,
      benefits: splitTextList(formData.benefits),
      targetMajors,
      targetUniversities,
      contactEmail: formData.contactEmail || undefined,
      contactPhone: normalizedContactPhone,
      officialWebsite: formData.officialWebsite || undefined,
      level: serializedLevel,
      startDate: formData.startDate || undefined,
      isRecurring: formData.isRecurring || false,
      recurringType: formData.recurringType || undefined,
      image: formData.imageUrl || undefined,
      categoryId: formData.categoryId || undefined,
      isActive: true
    };
  }, [formData, isEditMode, providerId]);

  const saveRequirements = async (scholarshipId: string) => {
    const tasks: Promise<unknown>[] = [];

    requirements.forEach((item) => {
      if (item.isRemoved) {
        if (item.id) {
          tasks.push(deleteRequirement.mutateAsync(item.id));
        }
        return;
      }

      const payloadData: Partial<ScholarshipRequirement> = {
        title: item.title,
        description: item.description || undefined,
        isRequired: item.isRequired,
        sortOrder: item.sortOrder
      };

      if (item.id) {
        tasks.push(updateRequirement.mutateAsync({ id: item.id, payload: payloadData }));
      } else if (item.title.trim()) {
        tasks.push(createRequirement.mutateAsync({ scholarshipId, payload: payloadData }));
      }
    });

    if (tasks.length) {
      await Promise.all(tasks);
    }
  };

  const saveDocuments = async (scholarshipId: string) => {
    const tasks: Promise<unknown>[] = [];

    documents.forEach((item) => {
      if (item.isRemoved) {
        if (item.id) {
          tasks.push(deleteDocument.mutateAsync(item.id));
        }
        return;
      }

      const payloadData: Partial<ScholarshipDocument> = {
        documentName: item.documentName,
        documentType: item.strictFileType ? item.documentType || 'other' : 'other',
        isRequired: item.isRequired,
        maxFileSizeMb: item.maxFileSizeMb ? Number(item.maxFileSizeMb) : undefined,
        sampleUrl: item.sampleUrl || undefined
      };

      if (item.id) {
        tasks.push(updateDocument.mutateAsync({ id: item.id, payload: payloadData }));
      } else if (item.documentName.trim()) {
        tasks.push(createDocument.mutateAsync({ scholarshipId, payload: payloadData }));
      }
    });

    if (tasks.length) {
      await Promise.all(tasks);
    }
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      notifyError('Vui lòng nhập tên học bổng.');
      return;
    }

    if (!providerId) {
      notifyError('Không xác định được tổ chức tài trợ. Hãy tải lại trang và thử lại.');
      return;
    }

    setIsSaving(true);

    try {
      if (isEditMode && id) {
        console.log('Updating scholarship with payload:', payload);
        await updateScholarship.mutateAsync({ id, payload });
        await saveRequirements(id);
        await saveDocuments(id);
        notifySuccess('Đã cập nhật học bổng.');
        navigate('/sponsor/scholarships');
        return;
      }

      console.log('Creating scholarship with payload:', payload);

      const created = await createScholarship.mutateAsync(payload as Partial<Scholarship>);
      const scholarshipId = created?.id || '';
      if (scholarshipId) {
        await saveRequirements(scholarshipId);
        await saveDocuments(scholarshipId);
      }
      notifySuccess('Đã tạo học bổng.');
      navigate('/sponsor/scholarships');
    } catch (error: any) {
      notifyError(error?.response?.data?.message || 'Không thể lưu học bổng.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      notifyError('Dung lượng ảnh không được vượt quá 5MB.');
      return;
    }

    setIsUploading(true);
    try {
      const result: any = await uploadImage.mutateAsync(file);
      const url = typeof result === 'string' ? result : result?.url;
      if (url) {
        setFormData((prev) => ({ ...prev, imageUrl: url }));
        notifySuccess('Tải ảnh lên thành công.');
      }
    } catch (error: any) {
      notifyError(error?.response?.data?.message || 'Không thể tải ảnh lên.');
    } finally {
      setIsUploading(false);
    }
  };

  const updateRequirementField = (index: number, field: keyof RequirementFormItem, value: any) => {
    setRequirements((prev) => prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item)));
  };

  const addRequirement = () => {
    setRequirements((prev) => [...prev, { title: '', description: '', isRequired: false, sortOrder: prev.length + 1 }]);
  };

  const removeRequirement = (index: number) => {
    setRequirements((prev) => prev.map((item, idx) => (idx === index ? { ...item, isRemoved: true } : item)));
  };

  const updateDocumentField = (index: number, field: keyof DocumentFormItem, value: any) => {
    setDocuments((prev) => prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item)));
  };

  const addDocument = () => {
    setDocuments((prev) => [
      ...prev,
      { documentName: '', documentType: 'other', strictFileType: false, isRequired: false, maxFileSizeMb: '', sampleUrl: '' }
    ]);
  };

  const removeDocument = (index: number) => {
    setDocuments((prev) => prev.map((item, idx) => (idx === index ? { ...item, isRemoved: true } : item)));
  };

  return (
    <Box>
      {/* Header */}
      <Stack direction="row" alignItems="center" spacing={2} mb={3}>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h4" fontWeight={700} gutterBottom>
            {isEditMode ? 'Cập nhật học bổng' : 'Tạo học bổng mới'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {isEditMode ? 'Chỉnh sửa thông tin học bổng của bạn' : 'Điền thông tin để tạo học bổng của bạn'}
          </Typography>
        </Box>
        <Button
          variant="contained"
          size="large"
          startIcon={<Save />}
          onClick={handleSubmit}
          disabled={isSaving || isDetailLoading || isResolvingProviderId}
        >
          {isEditMode ? 'Lưu cập nhật' : 'Lưu & Xuất bản'}
        </Button>
      </Stack>

      <Grid container spacing={3}>
        {/* Main Form */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Stack spacing={3}>
            {!providerId && <Alert severity="warning">Chưa resolve được tổ chức sponsor, nên hiện chưa thể tạo học bổng.</Alert>}
            {/* Thông tin cơ bản */}
            <MainCard title="Thông tin cơ bản">
              <Stack spacing={3}>
                <TextField
                  label="Tên học bổng"
                  fullWidth
                  required
                  placeholder="VD: Học bổng Tài năng Công nghệ 2024"
                  value={formData.name}
                  onChange={handleChange('name')}
                />

                <TextField
                  label="Mô tả"
                  fullWidth
                  required
                  multiline
                  rows={4}
                  placeholder="Mô tả chi tiết về học bổng..."
                  value={formData.description}
                  onChange={handleChange('description')}
                />

                <TextField
                  label="Đơn vị tài trợ"
                  fullWidth
                  required
                  placeholder="Tên công ty / tổ chức"
                  value={formData.provider}
                  onChange={handleChange('provider')}
                />

                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      label="Giá trị học bổng"
                      fullWidth
                      required
                      type="number"
                      placeholder="5000000"
                      value={formData.amount}
                      onChange={handleChange('amount')}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <AttachMoney sx={{ color: 'text.secondary' }} />
                          </InputAdornment>
                        ),
                        endAdornment: <InputAdornment position="end">VNĐ</InputAdornment>
                      }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      label="Số lượng suất"
                      fullWidth
                      required
                      type="number"
                      placeholder="10"
                      value={formData.numberOfAwards}
                      onChange={handleChange('numberOfAwards')}
                    />
                  </Grid>
                </Grid>
              </Stack>
            </MainCard>

            {/* Điều kiện và yêu cầu */}
            <MainCard title="Điều kiện và yêu cầu">
              <Stack spacing={3}>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <FormControl fullWidth required>
                      <InputLabel>Cấp học</InputLabel>
                      <Select
                        multiple
                        value={formData.level}
                        onChange={handleLevelChange}
                        input={<OutlinedInput label="Cấp học" />}
                        renderValue={(selected) => (
                          <Stack direction="row" spacing={0.5} useFlexGap flexWrap="wrap">
                            {(selected as string[]).map((value) => (
                              <Chip
                                key={value}
                                label={LEVEL_SELECT_OPTIONS.find((item) => item.value === value)?.label || value}
                                size="small"
                                sx={{ color: 'common.black', bgcolor: 'grey.200', fontWeight: 500 }}
                              />
                            ))}
                          </Stack>
                        )}
                        sx={{ color: 'common.black' }}
                      >
                        {LEVEL_SELECT_OPTIONS.map((levelOption) => (
                          <MenuItem key={levelOption.value} value={levelOption.value}>
                            <Checkbox checked={formData.level.includes(levelOption.value)} />
                            <ListItemText primary={levelOption.label} primaryTypographyProps={{ sx: { color: 'common.black' } }} />
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <FormControl fullWidth>
                      <InputLabel>Ngành học áp dụng</InputLabel>
                      <Select
                        multiple
                        value={formData.targetMajors}
                        onChange={handleMultiSelectChange('targetMajors')}
                        input={<OutlinedInput label="Ngành học áp dụng" />}
                        renderValue={(selected) => (
                          <Stack direction="row" spacing={0.5} useFlexGap flexWrap="wrap">
                            {(selected as string[]).map((value) => (
                              <Chip
                                key={value}
                                label={value === 'all' ? 'Tất cả' : value}
                                size="small"
                                sx={{ color: 'common.black', bgcolor: 'grey.200', fontWeight: 500 }}
                              />
                            ))}
                          </Stack>
                        )}
                        sx={{ color: 'common.black' }}
                      >
                        {MAJOR_SELECT_OPTIONS.map((major) => (
                          <MenuItem key={major} value={major}>
                            <Checkbox checked={formData.targetMajors.includes(major)} />
                            <ListItemText
                              primary={major === 'all' ? 'Tất cả' : major}
                              primaryTypographyProps={{ sx: { color: 'common.black' } }}
                            />
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                </Grid>

                <FormControl fullWidth>
                  <InputLabel>Trường áp dụng</InputLabel>
                  <Select
                    multiple
                    value={formData.targetUniversities}
                    onChange={handleMultiSelectChange('targetUniversities')}
                    input={<OutlinedInput label="Trường áp dụng" />}
                    renderValue={(selected) => (
                      <Stack direction="row" spacing={0.5} useFlexGap flexWrap="wrap">
                        {(selected as string[]).map((value) => (
                          <Chip
                            key={value}
                            label={value === 'all' ? 'Tất cả' : value}
                            size="small"
                            sx={{ color: 'common.black', bgcolor: 'grey.200', fontWeight: 500 }}
                          />
                        ))}
                      </Stack>
                    )}
                    sx={{ color: 'common.black' }}
                  >
                    {UNIVERSITY_SELECT_OPTIONS.map((university) => (
                      <MenuItem key={university} value={university}>
                        <Checkbox checked={formData.targetUniversities.includes(university)} />
                        <ListItemText
                          primary={university === 'all' ? 'Tất cả' : university}
                          primaryTypographyProps={{ sx: { color: 'common.black' } }}
                        />
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <FormControl fullWidth>
                      <InputLabel>Hệ GPA</InputLabel>
                      <Select value={formData.gpaScale} label="Hệ GPA" onChange={handleGpaScaleChange}>
                        {GPA_SCALE_OPTIONS.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 8 }}>
                    <TextField
                      label="Yêu cầu GPA tối thiểu"
                      fullWidth
                      type="number"
                      inputProps={{
                        step: 0.1,
                        min: 0,
                        max: formData.gpaScale === '10' ? 10 : 4
                      }}
                      placeholder={formData.gpaScale === '10' ? '7.5' : '3.0'}
                      helperText={`GPA theo hệ ${formData.gpaScale === '10' ? '10' : '4'}`}
                      value={formData.gpaRequirement}
                      onChange={handleChange('gpaRequirement')}
                    />
                  </Grid>
                </Grid>

                <TextField
                  label="Yêu cầu khác"
                  fullWidth
                  multiline
                  rows={4}
                  placeholder="VD: Chứng chỉ tiếng Anh, kinh nghiệm hoạt động xã hội..."
                  value={formData.requirements}
                  onChange={handleChange('requirements')}
                />

                <TextField
                  label="Quyền lợi"
                  fullWidth
                  multiline
                  rows={3}
                  placeholder="VD: Học phí, sinh hoạt phí, cơ hội thực tập..."
                  value={formData.benefits}
                  onChange={handleChange('benefits')}
                />
              </Stack>
            </MainCard>

            {/* Thời gian và tính định kỳ */}
            <MainCard title="Thời gian">
              <Stack spacing={3}>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      label="Ngày bắt đầu"
                      type="date"
                      fullWidth
                      required
                      value={formData.startDate}
                      onChange={handleChange('startDate')}
                      InputLabelProps={{ shrink: true }}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <CalendarToday sx={{ fontSize: 20, color: 'text.secondary' }} />
                          </InputAdornment>
                        )
                      }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      label="Hạn nộp hồ sơ"
                      type="date"
                      fullWidth
                      required
                      value={formData.endDate}
                      onChange={handleChange('endDate')}
                      InputLabelProps={{ shrink: true }}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <CalendarToday sx={{ fontSize: 20, color: 'text.secondary' }} />
                          </InputAdornment>
                        )
                      }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      label="Ngày công bố kết quả"
                      type="date"
                      fullWidth
                      value={formData.resultAnnouncementDate}
                      onChange={handleChange('resultAnnouncementDate')}
                      InputLabelProps={{ shrink: true }}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <CalendarToday sx={{ fontSize: 20, color: 'text.secondary' }} />
                          </InputAdornment>
                        )
                      }}
                    />
                  </Grid>
                </Grid>

                <Divider />

                <FormControlLabel
                  control={<Switch checked={formData.isRecurring} onChange={handleChange('isRecurring')} />}
                  label={
                    <Stack>
                      <Typography variant="subtitle2" fontWeight={600}>
                        Học bổng định kỳ
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Tự động gia hạn theo chu kỳ
                      </Typography>
                    </Stack>
                  }
                />

                {formData.isRecurring && (
                  <FormControl fullWidth>
                    <InputLabel>Loại định kỳ</InputLabel>
                    <Select value={formData.recurringType} onChange={handleChange('recurringType')} label="Loại định kỳ">
                      <MenuItem value="monthly">Hàng tháng</MenuItem>
                      <MenuItem value="quarterly">Hàng quý</MenuItem>
                      <MenuItem value="semester">Hàng học kỳ</MenuItem>
                      <MenuItem value="yearly">Hàng năm</MenuItem>
                    </Select>
                  </FormControl>
                )}
              </Stack>
            </MainCard>

            <MainCard title="Liên hệ và liên kết">
              <Stack spacing={3}>
                <TextField
                  label="Email liên hệ"
                  fullWidth
                  placeholder="scholarship@example.com"
                  value={formData.contactEmail}
                  onChange={handleChange('contactEmail')}
                />
                <TextField
                  label="Tên người liên hệ"
                  fullWidth
                  placeholder="VD: Nguyễn Văn A"
                  value={formData.contactPersonName}
                  onChange={handleChange('contactPersonName')}
                />
                <TextField
                  label="Số điện thoại liên hệ"
                  fullWidth
                  placeholder="028-7300-0000"
                  value={formData.contactPhone}
                  onChange={handleChange('contactPhone')}
                />
                <TextField
                  label="Website chính thức"
                  fullWidth
                  placeholder="https://example.com/scholarship"
                  value={formData.officialWebsite}
                  onChange={handleChange('officialWebsite')}
                />
                <Typography variant="subtitle2" gutterBottom fontWeight={600}>
                  Hình ảnh học bổng
                </Typography>
                <Stack spacing={2}>
                  {formData.imageUrl && (
                    <Box sx={{ position: 'relative', width: 'fit-content' }}>
                      <Box
                        component="img"
                        src={formData.imageUrl}
                        sx={{ width: '100%', maxWidth: 300, height: 'auto', borderRadius: 2, border: '1px solid', borderColor: 'divider' }}
                      />
                      <IconButton
                        size="small"
                        color="error"
                        sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'background.paper', '&:hover': { bgcolor: 'grey.100' } }}
                        onClick={() => setFormData((prev) => ({ ...prev, imageUrl: '' }))}
                      >
                        <Delete fontSize="small" />
                      </IconButton>
                    </Box>
                  )}
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Button variant="outlined" component="label" startIcon={<CloudUpload />} disabled={isUploading}>
                      {isUploading ? 'Đang tải lên...' : formData.imageUrl ? 'Thay đổi ảnh' : 'Tải ảnh lên'}
                      <input type="file" hidden accept="image/*" onChange={handleImageUpload} />
                    </Button>
                    {!formData.imageUrl && (
                      <Typography variant="caption" color="text.secondary">
                        Hỗ trợ: JPG, PNG, WebP. Tối đa 5MB.
                      </Typography>
                    )}
                  </Stack>
                  <TextField
                    label="Hoặc dán URL hình ảnh"
                    fullWidth
                    size="small"
                    placeholder="https://example.com/image.jpg"
                    value={formData.imageUrl}
                    onChange={handleChange('imageUrl')}
                  />
                </Stack>

                <TextField
                  label="Category ID"
                  fullWidth
                  placeholder="UUID"
                  value={formData.categoryId}
                  onChange={handleChange('categoryId')}
                />
              </Stack>
            </MainCard>

            <MainCard title="Điều kiện chi tiết">
              <Stack spacing={2}>
                {requirements
                  .filter((item) => !item.isRemoved)
                  .map((item, index) => (
                    <Stack key={item.id || index} spacing={2} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                      <TextField
                        label="Tiêu đề"
                        fullWidth
                        value={item.title}
                        onChange={(event) => updateRequirementField(index, 'title', event.target.value)}
                      />
                      <TextField
                        label="Mô tả"
                        fullWidth
                        multiline
                        rows={2}
                        value={item.description}
                        onChange={(event) => updateRequirementField(index, 'description', event.target.value)}
                      />
                      <Stack direction="row" spacing={2} alignItems="center">
                        <FormControlLabel
                          control={
                            <Switch
                              checked={item.isRequired}
                              onChange={(event) => updateRequirementField(index, 'isRequired', event.target.checked)}
                            />
                          }
                          label="Bắt buộc"
                        />
                        <TextField
                          label="Thứ tự"
                          type="number"
                          value={item.sortOrder}
                          onChange={(event) => updateRequirementField(index, 'sortOrder', Number(event.target.value))}
                          sx={{ width: 120 }}
                        />
                        <Button color="error" variant="outlined" onClick={() => removeRequirement(index)}>
                          Xóa
                        </Button>
                      </Stack>
                    </Stack>
                  ))}
                <Button variant="outlined" onClick={addRequirement}>
                  Thêm điều kiện
                </Button>
              </Stack>
            </MainCard>

            <MainCard title="Hồ sơ yêu cầu">
              <Stack spacing={2}>
                {documents
                  .filter((item) => !item.isRemoved)
                  .map((item, index) => (
                    <Stack key={item.id || index} spacing={2} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                      <TextField
                        label="Tên tài liệu"
                        fullWidth
                        value={item.documentName}
                        onChange={(event) => updateDocumentField(index, 'documentName', event.target.value)}
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={item.strictFileType}
                            onChange={(event) => {
                              const checked = event.target.checked;
                              updateDocumentField(index, 'strictFileType', checked);
                              if (!checked) {
                                updateDocumentField(index, 'documentType', 'other');
                              }
                            }}
                          />
                        }
                        label="Giới hạn loại file"
                      />
                      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                        <FormControl fullWidth>
                          <InputLabel>Loại tài liệu</InputLabel>
                          <Select
                            value={item.strictFileType ? item.documentType : 'other'}
                            onChange={(event) => updateDocumentField(index, 'documentType', event.target.value)}
                            label="Loại tài liệu"
                            disabled={!item.strictFileType}
                          >
                            {STRICT_DOCUMENT_TYPE_OPTIONS.map((option) => (
                              <MenuItem key={option.value} value={option.value}>
                                {option.label}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                        <TextField
                          label="Dung lượng tối đa (MB)"
                          type="number"
                          value={item.maxFileSizeMb}
                          onChange={(event) => updateDocumentField(index, 'maxFileSizeMb', event.target.value)}
                        />
                      </Stack>
                      {!item.strictFileType && (
                        <Typography variant="caption" color="text.secondary">
                          Mặc định chấp nhận toàn bộ định dạng (pdf, word, txt, ...). Tùy chọn nếu muốn giới hạn.
                        </Typography>
                      )}
                      <TextField
                        label="Sample URL"
                        fullWidth
                        value={item.sampleUrl}
                        onChange={(event) => updateDocumentField(index, 'sampleUrl', event.target.value)}
                      />
                      <Stack direction="row" spacing={2} alignItems="center">
                        <FormControlLabel
                          control={
                            <Switch
                              checked={item.isRequired}
                              onChange={(event) => updateDocumentField(index, 'isRequired', event.target.checked)}
                            />
                          }
                          label="Bat buoc"
                        />
                        <Button color="error" variant="outlined" onClick={() => removeDocument(index)}>
                          Xóa
                        </Button>
                      </Stack>
                    </Stack>
                  ))}
                <Button variant="outlined" onClick={addDocument}>
                  Thêm hồ sơ
                </Button>
              </Stack>
            </MainCard>
          </Stack>
        </Grid>

        {/* Sidebar - Tips & Preview */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack spacing={3}>
            {/* Tips */}
            <MainCard>
              <Stack spacing={2}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <School color="primary" />
                  <Typography variant="h6" fontWeight={600}>
                    Gợi ý tạo học bổng
                  </Typography>
                </Stack>
                <Divider />
                <Box>
                  <Typography variant="subtitle2" gutterBottom fontWeight={600}>
                    ✅ Tên ngắn gọn, dễ nhớ
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    VD: "Học bổng Tài năng CNTT 2024"
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="subtitle2" gutterBottom fontWeight={600}>
                    ✅ Mô tả rõ ràng, chi tiết
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Giúp sinh viên hiểu rõ mục đích và giá trị
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="subtitle2" gutterBottom fontWeight={600}>
                    ✅ Yêu cầu hợp lý
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Không quá khắt khe để thu hút ứng viên
                  </Typography>
                </Box>
              </Stack>
            </MainCard>

            {/* Status Alert */}
            <Alert severity="info">
              <Typography variant="caption">
                Sau khi tạo, học bổng sẽ được xuất bản ngay lập tức và sinh viên có thể nộp hồ sơ. Bạn có thể chỉnh sửa hoặc tạm dừng bất kỳ
                lúc nào.
              </Typography>
            </Alert>

            {/* Preview Card */}
            <MainCard title="Xem trước">
              <Stack spacing={2}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Tên học bổng
                  </Typography>
                  <Typography variant="subtitle1" fontWeight={600}>
                    {formData.name || '(Chưa nhập)'}
                  </Typography>
                </Box>
                <Divider />
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Giá trị
                  </Typography>
                  <Typography variant="h6" color="primary.main" fontWeight={700}>
                    {formData.amount ? `${parseInt(formData.amount).toLocaleString('vi-VN')} VNĐ` : '0 VNĐ'}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Số suất
                  </Typography>
                  <Typography variant="subtitle1" fontWeight={600}>
                    {formData.numberOfAwards || 0} suất
                  </Typography>
                </Box>
                {formData.isRecurring && (
                  <Chip
                    label={`Định kỳ ${
                      formData.recurringType === 'monthly'
                        ? 'hàng tháng'
                        : formData.recurringType === 'quarterly'
                          ? 'hàng quý'
                          : formData.recurringType === 'semester'
                            ? 'hàng học kỳ'
                            : 'hàng năm'
                    }`}
                    color="success"
                    size="small"
                    sx={{
                      bgcolor: 'success.main',
                      color: 'common.black',
                      fontWeight: 600
                    }}
                  />
                )}
              </Stack>
            </MainCard>
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
}
