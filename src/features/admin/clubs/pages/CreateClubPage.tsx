import { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  FormControl,
  FormControlLabel,
  FormHelperText,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { ArrowBack, Business, PublishOutlined, SaveOutlined } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { notifyError, notifySuccess } from 'utils/notification';
import { parseApiError } from 'shared/api/error';
import { useCreateClub, useOrganizations } from '../index';
import ImageUploadField from 'shared/ui/components/ImageUploadField';
import { OrgPickerInline } from './OrgPickerInline';
import type { CreateClubPayload, VisibilityMode } from '../model/types';
import { CLUB_TAGS } from '../model/types';

type FormErrors = Partial<Record<string, string>>;

const defaultForm = () => ({
  name: '',
  description: '',
  tags: [] as string[],
  organizationId: '',
  organizationName: '',
  logoUrl: '',
  bannerUrl: '',
  contactEmail: '',
  websiteUrl: '',
  meetingSchedule: '',
  meetingLocation: '',
  visibilityMode: 'draft' as VisibilityMode,
  scheduledPublishAt: ''
});

// ── Main page ──────────────────────────────────────────────────────────────
export default function CreateClubPage() {
  const navigate = useNavigate();
  const createMutation = useCreateClub();
  const { data: orgs = [], isLoading: loadingOrgs } = useOrganizations();

  void loadingOrgs;

  const [form, setForm] = useState(defaultForm());
  const [errors, setErrors] = useState<FormErrors>({});

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
    setForm((p) => ({ ...p, [key]: value }));
    if (errors[key as keyof FormErrors]) {
      setErrors((p) => ({ ...p, [key]: undefined }));
    }
  };

  const validate = (): boolean => {
    const e: FormErrors = {};
    if (!form.name.trim()) e.name = 'Tên CLB không được để trống.';
    else if (form.name.length > 80) e.name = 'Tối đa 80 ký tự.';
    if (!form.description.trim()) e.description = 'Mô tả không được để trống.';
    else if (form.description.length > 500) e.description = 'Tối đa 500 ký tự.';
    if (form.tags.length === 0) e.tags = 'Chọn ít nhất 1 danh mục.';
    if (!form.organizationId) e.organizationId = 'Vui lòng chọn tổ chức.';
    if (!form.contactEmail.trim()) e.contactEmail = 'Email liên hệ bắt buộc.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail)) e.contactEmail = 'Email không hợp lệ.';
    if (form.websiteUrl && !/^https?:\/\//.test(form.websiteUrl)) e.websiteUrl = 'URL phải bắt đầu bằng http(s)://';
    if (form.visibilityMode === 'scheduled') {
      if (!form.scheduledPublishAt) {
        (e as Record<string, string>).scheduledPublishAt = 'Chọn thời điểm đăng.';
      } else if (new Date(form.scheduledPublishAt) <= new Date()) {
        (e as Record<string, string>).scheduledPublishAt = 'Thời điểm đăng phải sau thời điểm hiện tại.';
      }
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    try {
      const payload: CreateClubPayload = {
        name: form.name.trim(),
        description: form.description.trim(),
        tags: form.tags,
        organizationId: form.organizationId,
        organizationName: form.organizationName,
        contactEmail: form.contactEmail.trim(),
        ...(form.logoUrl?.trim() && { logoUrl: form.logoUrl.trim() }),
        ...(form.bannerUrl?.trim() && { bannerUrl: form.bannerUrl.trim() }),
        ...(form.websiteUrl?.trim() && { websiteUrl: form.websiteUrl.trim() }),
        ...(form.meetingSchedule?.trim() && { meetingSchedule: form.meetingSchedule.trim() }),
        ...(form.meetingLocation?.trim() && { meetingLocation: form.meetingLocation.trim() }),
        visibilityMode: form.visibilityMode,
        ...(form.visibilityMode === 'scheduled' &&
          form.scheduledPublishAt && {
            scheduledPublishAt: new Date(form.scheduledPublishAt).toISOString()
          })
      };
      await createMutation.mutateAsync(payload);
      notifySuccess('CLB đã được tạo thành công!');
      navigate('/admin/clubs/dashboard');
    } catch (error) {
      notifyError(parseApiError(error, 'Tạo CLB thất bại.').message);
    }
  };

  const submitLabel = form.visibilityMode === 'draft' ? 'Lưu nháp' : form.visibilityMode === 'scheduled' ? 'Hẹn giờ đăng' : 'Xuất bản ngay';

  const submitIcon = form.visibilityMode === 'draft' ? <SaveOutlined /> : <PublishOutlined />;

  return (
    <Stack spacing={3} sx={{ pt: 2 }}>
      {/* Header */}
      <Stack direction="row" alignItems="center" spacing={1}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/admin/clubs/dashboard')} variant="text" color="inherit">
          Quay lại
        </Button>
      </Stack>

      <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" spacing={2}>
        <Box>
          <Typography variant="h3" fontWeight={700}>
            Tạo câu lạc bộ
          </Typography>
          <Typography color="text.secondary">Điền đầy đủ thông tin để tạo CLB mới cho tổ chức của bạn.</Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={createMutation.isPending ? <CircularProgress size={16} color="inherit" /> : submitIcon}
          onClick={handleSubmit}
          disabled={createMutation.isPending}
          size="large"
        >
          {createMutation.isPending ? 'Đang tạo...' : submitLabel}
        </Button>
      </Stack>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1fr 360px' }, gap: 3, alignItems: 'start' }}>
        {/* ── Left column ── */}
        <Stack spacing={2.5}>
          {/* Basic info */}
          <Card variant="outlined" sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Thông tin cơ bản
              </Typography>
              <Stack spacing={2}>
                <TextField
                  label="Tên câu lạc bộ"
                  required
                  value={form.name}
                  onChange={(e) => set('name', e.target.value)}
                  error={!!errors.name}
                  helperText={errors.name ?? `${form.name.length}/80`}
                  inputProps={{ maxLength: 80 }}
                  fullWidth
                />
                <TextField
                  label="Mô tả"
                  required
                  value={form.description}
                  onChange={(e) => set('description', e.target.value)}
                  error={!!errors.description}
                  helperText={errors.description ?? `${form.description.length}/500`}
                  inputProps={{ maxLength: 500 }}
                  multiline
                  minRows={4}
                  fullWidth
                />

                {/* Tags */}
                <Box>
                  <Typography variant="body2" fontWeight={600} sx={{ mb: 1 }}>
                    Danh mục{' '}
                    <Typography component="span" color="error.main">
                      *
                    </Typography>
                  </Typography>
                  <Stack direction="row" flexWrap="wrap" gap={1}>
                    {CLUB_TAGS.map((tag) => {
                      const selected = form.tags.includes(tag);
                      return (
                        <Chip
                          key={tag}
                          label={tag}
                          clickable
                          color={selected ? 'primary' : 'default'}
                          variant={selected ? 'filled' : 'outlined'}
                          onClick={() => set('tags', selected ? form.tags.filter((t) => t !== tag) : [...form.tags, tag])}
                          sx={{ textTransform: 'capitalize' }}
                        />
                      );
                    })}
                  </Stack>
                  {errors.tags && (
                    <FormHelperText error sx={{ mt: 0.5 }}>
                      {errors.tags}
                    </FormHelperText>
                  )}
                </Box>
              </Stack>
            </CardContent>
          </Card>

          {/* Media */}
          <Card variant="outlined" sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Hình ảnh
              </Typography>
              <Stack spacing={2.5}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <Box sx={{ width: { xs: '100%', sm: 160 } }}>
                    <ImageUploadField
                      label="Logo CLB"
                      hint="Ảnh vuông 1:1"
                      aspectRatio="1:1"
                      value={form.logoUrl ?? ''}
                      onChange={(url) => set('logoUrl', url)}
                    />
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <ImageUploadField
                      label="Banner CLB"
                      hint="Ảnh bìa 16:9"
                      aspectRatio="16:9"
                      value={form.bannerUrl ?? ''}
                      onChange={(url) => set('bannerUrl', url)}
                    />
                  </Box>
                </Stack>
              </Stack>
            </CardContent>
          </Card>

          {/* Contact & Activity */}
          <Card variant="outlined" sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Liên hệ & Hoạt động
              </Typography>
              <Stack spacing={2}>
                <TextField
                  label="Email liên hệ"
                  required
                  type="email"
                  value={form.contactEmail}
                  onChange={(e) => set('contactEmail', e.target.value)}
                  error={!!errors.contactEmail}
                  helperText={errors.contactEmail}
                  fullWidth
                />
                <TextField
                  label="Website"
                  type="url"
                  value={form.websiteUrl ?? ''}
                  onChange={(e) => set('websiteUrl', e.target.value)}
                  error={!!errors.websiteUrl}
                  helperText={errors.websiteUrl ?? 'Tuỳ chọn'}
                  fullWidth
                  placeholder="https://..."
                />
                <Divider />
                <TextField
                  label="Lịch họp định kỳ"
                  value={form.meetingSchedule ?? ''}
                  onChange={(e) => set('meetingSchedule', e.target.value)}
                  fullWidth
                  placeholder="Vd: Thứ 6 hàng tuần, 18:00–20:00"
                  helperText="Tuỳ chọn"
                />
                <TextField
                  label="Địa điểm họp"
                  value={form.meetingLocation ?? ''}
                  onChange={(e) => set('meetingLocation', e.target.value)}
                  fullWidth
                  placeholder="Vd: Phòng B4-301, HCMUT"
                  helperText="Tuỳ chọn"
                />
              </Stack>
            </CardContent>
          </Card>
        </Stack>

        {/* ── Right column ── */}
        <Stack spacing={2.5}>
          {/* Organization */}
          <Card variant="outlined" sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
                <Business color="action" />
                <Typography variant="h6" fontWeight={700}>
                  Tổ chức trực thuộc
                </Typography>
              </Stack>
              <OrgPickerInline
                value={form.organizationId}
                orgName={form.organizationName}
                orgs={orgs}
                loadingOrgs={loadingOrgs}
                onChange={(id, name) => {
                  set('organizationId', id);
                  set('organizationName', name);
                }}
                error={errors.organizationId}
              />
            </CardContent>
          </Card>

          {/* Visibility */}
          <Card variant="outlined" sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Chế độ xuất bản
              </Typography>
              <FormControl>
                <RadioGroup value={form.visibilityMode} onChange={(e) => set('visibilityMode', e.target.value as VisibilityMode)}>
                  <FormControlLabel
                    value="draft"
                    control={<Radio />}
                    label={
                      <Box>
                        <Typography variant="body2" fontWeight={600}>
                          Lưu nháp
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Chưa hiển thị với người dùng
                        </Typography>
                      </Box>
                    }
                  />
                  <FormControlLabel
                    value="publish_now"
                    control={<Radio />}
                    label={
                      <Box>
                        <Typography variant="body2" fontWeight={600}>
                          Xuất bản ngay
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          CLB sẽ hiển thị ngay sau khi tạo
                        </Typography>
                      </Box>
                    }
                  />
                  <FormControlLabel
                    value="scheduled"
                    control={<Radio />}
                    label={
                      <Box>
                        <Typography variant="body2" fontWeight={600}>
                          Hẹn giờ
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Tự động đăng vào thời điểm chỉ định
                        </Typography>
                      </Box>
                    }
                  />
                </RadioGroup>
              </FormControl>

              {form.visibilityMode === 'scheduled' && (
                <TextField
                  label="Thời điểm đăng"
                  type="datetime-local"
                  value={form.scheduledPublishAt ?? ''}
                  onChange={(e) => set('scheduledPublishAt', e.target.value)}
                  error={!!(errors as Record<string, string>).scheduledPublishAt}
                  helperText={(errors as Record<string, string>).scheduledPublishAt}
                  fullWidth
                  sx={{ mt: 2 }}
                  InputLabelProps={{ shrink: true }}
                  inputProps={{ min: new Date().toISOString().slice(0, 16) }}
                />
              )}
            </CardContent>
          </Card>
        </Stack>
      </Box>
    </Stack>
  );
}
