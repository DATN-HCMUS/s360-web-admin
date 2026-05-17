import { useState } from 'react';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  FormHelperText,
  IconButton,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { Business, Close } from '@mui/icons-material';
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

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated?: () => void;
}

export default function CreateClubDialog({ open, onClose, onCreated }: Props) {
  const createMutation = useCreateClub();
  const { data: orgs = [], isLoading: loadingOrgs } = useOrganizations();

  const [form, setForm] = useState(defaultForm());
  const [errors, setErrors] = useState<FormErrors>({});
  const [step, setStep] = useState(0); // 0 = basic info, 1 = media & contact, 2 = publish

  const set = <K extends keyof ReturnType<typeof defaultForm>>(key: K, value: ReturnType<typeof defaultForm>[K]) => {
    setForm((p) => ({ ...p, [key]: value }));
    setErrors((p) => ({ ...p, [key]: undefined }));
  };

  const validate = (): boolean => {
    const e: FormErrors = {};
    if (!form.name.trim()) e.name = 'Tên CLB không được để trống.';
    else if (form.name.length > 80) e.name = 'Tối đa 80 ký tự.';
    if (!form.description.trim()) e.description = 'Mô tả không được để trống.';
    if (form.tags.length === 0) e.tags = 'Chọn ít nhất 1 danh mục.';
    if (!form.organizationId) e.organizationId = 'Vui lòng chọn tổ chức.';
    if (!form.contactEmail.trim()) e.contactEmail = 'Email liên hệ bắt buộc.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail)) e.contactEmail = 'Email không hợp lệ.';
    if (form.visibilityMode === 'scheduled' && !form.scheduledPublishAt) {
      e.scheduledPublishAt = 'Chọn thời điểm đăng.';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleClose = () => {
    setForm(defaultForm());
    setErrors({});
    setStep(0);
    onClose();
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
        ...(form.logoUrl && { logoUrl: form.logoUrl }),
        ...(form.bannerUrl && { bannerUrl: form.bannerUrl }),
        ...(form.websiteUrl.trim() && { websiteUrl: form.websiteUrl.trim() }),
        ...(form.meetingSchedule.trim() && { meetingSchedule: form.meetingSchedule.trim() }),
        ...(form.meetingLocation.trim() && { meetingLocation: form.meetingLocation.trim() }),
        visibilityMode: form.visibilityMode,
        ...(form.visibilityMode === 'scheduled' &&
          form.scheduledPublishAt && {
            scheduledPublishAt: new Date(form.scheduledPublishAt).toISOString()
          })
      };
      await createMutation.mutateAsync(payload);
      notifySuccess('CLB đã được tạo thành công!');
      onCreated?.();
      handleClose();
    } catch (error) {
      notifyError(parseApiError(error, 'Tạo CLB thất bại.').message);
    }
  };

  const STEPS = ['Thông tin cơ bản', 'Hình ảnh & Liên hệ', 'Xuất bản'];

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth scroll="paper">
      <DialogTitle>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography variant="h6" fontWeight={700}>
              Tạo câu lạc bộ mới
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Bước {step + 1} / {STEPS.length} — {STEPS[step]}
            </Typography>
          </Box>
          <IconButton size="small" onClick={handleClose}>
            <Close fontSize="small" />
          </IconButton>
        </Stack>

        {/* Step indicators */}
        <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
          {STEPS.map((s, i) => (
            <Box
              key={i}
              sx={{
                flex: 1,
                height: 4,
                borderRadius: 2,
                bgcolor: i <= step ? 'primary.main' : 'divider',
                transition: 'background-color 0.3s'
              }}
            />
          ))}
        </Stack>
      </DialogTitle>

      <DialogContent dividers sx={{ py: 3 }}>
        {/* ── Step 0: Basic info ── */}
        {step === 0 && (
          <Stack spacing={2.5}>
            <TextField
              label="Tên câu lạc bộ"
              required
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              error={!!errors.name}
              helperText={errors.name ?? `${form.name.length}/80`}
              inputProps={{ maxLength: 80 }}
              fullWidth
              autoFocus
            />
            <TextField
              label="Mô tả CLB"
              required
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              error={!!errors.description}
              helperText={errors.description ?? `${form.description.length}/500`}
              inputProps={{ maxLength: 500 }}
              multiline
              minRows={3}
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
              {errors.tags && <FormHelperText error>{errors.tags}</FormHelperText>}
            </Box>

            {/* Organization */}
            <Box>
              <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
                <Business fontSize="small" color="action" />
                <Typography variant="body2" fontWeight={600}>
                  Tổ chức trực thuộc{' '}
                  <Typography component="span" color="error.main">
                    *
                  </Typography>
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
            </Box>
          </Stack>
        )}

        {/* ── Step 1: Media & Contact ── */}
        {step === 1 && (
          <Stack spacing={3}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <Box sx={{ flex: 1 }}>
                <ImageUploadField
                  label="Logo CLB"
                  hint="Ảnh vuông 1:1, đại diện cho CLB"
                  aspectRatio="1:1"
                  value={form.logoUrl}
                  onChange={(url) => set('logoUrl', url)}
                />
              </Box>
              <Box sx={{ flex: 2 }}>
                <ImageUploadField
                  label="Banner CLB"
                  hint="Ảnh bìa 16:9 hiển thị trên trang CLB"
                  aspectRatio="16:9"
                  value={form.bannerUrl}
                  onChange={(url) => set('bannerUrl', url)}
                />
              </Box>
            </Stack>

            <Divider />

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
              value={form.websiteUrl}
              onChange={(e) => set('websiteUrl', e.target.value)}
              fullWidth
              placeholder="https://..."
              helperText="Tuỳ chọn"
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label="Lịch họp định kỳ"
                value={form.meetingSchedule}
                onChange={(e) => set('meetingSchedule', e.target.value)}
                fullWidth
                placeholder="Vd: Thứ 6 hàng tuần, 18:00–20:00"
                helperText="Tuỳ chọn"
              />
              <TextField
                label="Địa điểm họp"
                value={form.meetingLocation}
                onChange={(e) => set('meetingLocation', e.target.value)}
                fullWidth
                placeholder="Vd: Phòng B4-301, HCMUT"
                helperText="Tuỳ chọn"
              />
            </Stack>
          </Stack>
        )}

        {/* ── Step 2: Publish ── */}
        {step === 2 && (
          <Stack spacing={2.5}>
            <Alert severity="info" sx={{ borderRadius: 2 }}>
              <Typography variant="body2" fontWeight={600}>
                Kiểm tra lại trước khi tạo
              </Typography>
              <Typography variant="body2">
                CLB: <strong>{form.name}</strong> · Tổ chức: <strong>{form.organizationName || '—'}</strong>
              </Typography>
            </Alert>

            <Typography variant="subtitle2" fontWeight={700}>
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
                        Chưa hiển thị — chỉnh sửa thêm sau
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
                        CLB hiển thị ngay sau khi tạo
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
                        Hẹn giờ đăng
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Tự động đăng vào thời điểm bạn chọn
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
                value={form.scheduledPublishAt}
                onChange={(e) => set('scheduledPublishAt', e.target.value)}
                error={!!errors.scheduledPublishAt}
                helperText={errors.scheduledPublishAt}
                fullWidth
                InputLabelProps={{ shrink: true }}
                inputProps={{ min: new Date().toISOString().slice(0, 16) }}
              />
            )}
          </Stack>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        {step > 0 && (
          <Button onClick={() => setStep((s) => s - 1)} disabled={createMutation.isPending}>
            Quay lại
          </Button>
        )}
        <Box sx={{ flex: 1 }} />
        {step < STEPS.length - 1 ? (
          <Button
            variant="contained"
            onClick={() => {
              if (step === 0) {
                const e: FormErrors = {};
                if (!form.name.trim()) e.name = 'Bắt buộc.';
                if (!form.description.trim()) e.description = 'Bắt buộc.';
                if (form.tags.length === 0) e.tags = 'Chọn ít nhất 1 danh mục.';
                if (!form.organizationId) e.organizationId = 'Vui lòng chọn tổ chức.';
                if (Object.keys(e).length > 0) {
                  setErrors(e);
                  return;
                }
              }
              if (step === 1) {
                const e: FormErrors = {};
                if (!form.contactEmail.trim()) e.contactEmail = 'Email liên hệ bắt buộc.';
                else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail)) e.contactEmail = 'Email không hợp lệ.';
                if (Object.keys(e).length > 0) {
                  setErrors(e);
                  return;
                }
              }
              setStep((s) => s + 1);
            }}
          >
            Tiếp tục
          </Button>
        ) : (
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={createMutation.isPending}
            startIcon={createMutation.isPending ? <CircularProgress size={16} color="inherit" /> : undefined}
          >
            {createMutation.isPending
              ? 'Đang tạo...'
              : form.visibilityMode === 'draft'
                ? 'Lưu nháp'
                : form.visibilityMode === 'scheduled'
                  ? 'Hẹn giờ đăng'
                  : 'Tạo & Xuất bản'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}

// ── Alert component used in step 2 ──────────────────────────────────────────
function Alert({ severity, children, sx }: { severity: 'info' | 'success' | 'warning' | 'error'; children: React.ReactNode; sx?: object }) {
  const colors = { info: '#0288d1', success: '#2e7d32', warning: '#ed6c02', error: '#d32f2f' };
  const bgColors = { info: '#e3f2fd', success: '#e8f5e9', warning: '#fff3e0', error: '#ffebee' };
  return (
    <Box sx={{ p: 2, borderRadius: 2, bgcolor: bgColors[severity], border: `1px solid ${colors[severity]}20`, ...sx }}>{children}</Box>
  );
}
