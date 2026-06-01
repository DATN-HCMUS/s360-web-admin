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
  FormHelperText,
  IconButton,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { Close, PushPin } from '@mui/icons-material';
import ImageUploadField from 'shared/ui/components/ImageUploadField';
import { notifyError, notifySuccess } from 'utils/notification';
import { parseApiError } from 'shared/api/error';
import { useCreateEventPost } from '../index';

type FormErrors = Partial<Record<'title' | 'content' | 'startDateTime' | 'endDateTime' | 'location' | 'registrationUrl', string>>;

const defaultForm = () => ({
  title: '',
  content: '',
  startDateTime: '',
  endDateTime: '',
  location: '',
  onlinePlatform: '',
  registrationUrl: '',
  imageUrl: '',
  attachmentUrls: ''
});

const toUrlList = (value: string) =>
  value
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean);

export default function CreateEventPostDialog({
  open,
  onClose,
  clubId,
  clubName
}: {
  open: boolean;
  onClose: () => void;
  clubId: string;
  clubName?: string;
}) {
  const createMutation = useCreateEventPost();
  const [form, setForm] = useState(defaultForm());
  const [errors, setErrors] = useState<FormErrors>({});

  const set = <K extends keyof ReturnType<typeof defaultForm>>(key: K, value: ReturnType<typeof defaultForm>[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleClose = () => {
    setForm(defaultForm());
    setErrors({});
    onClose();
  };

  const validate = () => {
    const nextErrors: FormErrors = {};
    if (!form.title.trim()) nextErrors.title = 'Nhập tiêu đề event.';
    if (!form.content.trim()) nextErrors.content = 'Nhập mô tả/nội dung event.';
    if (!form.startDateTime) nextErrors.startDateTime = 'Chọn thời gian bắt đầu.';
    if (!form.endDateTime) nextErrors.endDateTime = 'Chọn thời gian kết thúc.';
    if (form.startDateTime && form.endDateTime && form.endDateTime <= form.startDateTime) {
      nextErrors.endDateTime = 'Thời gian kết thúc phải sau thời gian bắt đầu.';
    }
    if (!form.location.trim() && !form.onlinePlatform.trim()) {
      nextErrors.location = 'Nhập địa điểm hoặc nền tảng online.';
    }
    if (!form.registrationUrl.trim()) nextErrors.registrationUrl = 'Nhập link đăng ký ngoài.';
    else if (!/^https?:\/\//.test(form.registrationUrl.trim())) nextErrors.registrationUrl = 'Link phải bắt đầu bằng http(s)://';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    try {
      await createMutation.mutateAsync({
        clubId,
        clubName,
        title: form.title.trim(),
        content: form.content.trim(),
        startDateTime: new Date(form.startDateTime).toISOString(),
        endDateTime: new Date(form.endDateTime).toISOString(),
        location: form.location.trim() || undefined,
        onlinePlatform: form.onlinePlatform.trim() || undefined,
        registrationUrl: form.registrationUrl.trim(),
        images: form.imageUrl ? [form.imageUrl] : [],
        attachments: toUrlList(form.attachmentUrls),
        pinned: true
      });
      notifySuccess('Event post đã được tạo và ghim lên đầu tab Posts.');
      handleClose();
    } catch (error) {
      notifyError(parseApiError(error, 'Tạo event post thất bại.').message);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth scroll="paper">
      <DialogTitle>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography variant="h6" fontWeight={700}>
              Tạo Event post
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Event được lưu như một bài post thuộc CLB, không quản lý danh sách đăng ký trong hệ thống.
            </Typography>
          </Box>
          <IconButton size="small" onClick={handleClose}>
            <Close fontSize="small" />
          </IconButton>
        </Stack>
      </DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2.5}>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Chip label="type: Event" color="secondary" size="small" />
            <Chip icon={<PushPin />} label="Pinned mặc định" color="primary" variant="outlined" size="small" />
            <Chip label={clubName || clubId} variant="outlined" size="small" />
          </Stack>

          <TextField
            label="Tiêu đề"
            required
            value={form.title}
            onChange={(e) => set('title', e.target.value)}
            error={!!errors.title}
            helperText={errors.title}
            fullWidth
            autoFocus
          />
          <TextField
            label="Content / description"
            required
            value={form.content}
            onChange={(e) => set('content', e.target.value)}
            error={!!errors.content}
            helperText={errors.content}
            multiline
            minRows={5}
            fullWidth
          />

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
            <TextField
              label="Start date time"
              type="datetime-local"
              required
              value={form.startDateTime}
              onChange={(e) => set('startDateTime', e.target.value)}
              error={!!errors.startDateTime}
              helperText={errors.startDateTime}
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
            <TextField
              label="End date time"
              type="datetime-local"
              required
              value={form.endDateTime}
              onChange={(e) => set('endDateTime', e.target.value)}
              error={!!errors.endDateTime}
              helperText={errors.endDateTime}
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
            <TextField
              label="Location"
              value={form.location}
              onChange={(e) => set('location', e.target.value)}
              error={!!errors.location}
              helperText={errors.location ?? 'Nhập nếu event offline/hybrid'}
              fullWidth
            />
            <TextField
              label="Online platform"
              value={form.onlinePlatform}
              onChange={(e) => set('onlinePlatform', e.target.value)}
              helperText="Vd: Google Meet, Zoom, MS Teams"
              fullWidth
            />
          </Box>

          <TextField
            label="Registration URL"
            required
            value={form.registrationUrl}
            onChange={(e) => set('registrationUrl', e.target.value)}
            error={!!errors.registrationUrl}
            helperText={errors.registrationUrl ?? 'Link Google Form / MS Form / form ngoài. Nút đăng ký sẽ mở link này.'}
            fullWidth
          />

          <Divider />

          <ImageUploadField
            label="Ảnh event"
            hint="Dùng làm thumbnail/ảnh đầu tiên của event post"
            aspectRatio="16:9"
            value={form.imageUrl}
            onChange={(url) => set('imageUrl', url)}
          />

          <Box>
            <TextField
              label="Attachments / image URLs"
              value={form.attachmentUrls}
              onChange={(e) => set('attachmentUrls', e.target.value)}
              multiline
              minRows={3}
              fullWidth
              placeholder="Mỗi dòng một URL"
            />
            <FormHelperText>Tuỳ chọn. Dùng cho file/ảnh đã có URL.</FormHelperText>
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={handleClose} disabled={createMutation.isPending}>
          Huỷ
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={createMutation.isPending}
          startIcon={createMutation.isPending ? <CircularProgress size={16} color="inherit" /> : undefined}
        >
          {createMutation.isPending ? 'Đang tạo...' : 'Tạo Event post'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
