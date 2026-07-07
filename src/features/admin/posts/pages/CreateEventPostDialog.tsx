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
import { useTranslation } from 'react-i18next';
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
  const { t } = useTranslation();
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
    if (!form.title.trim()) nextErrors.title = t('posts.createEventDialog.errors.titleRequired');
    if (!form.content.trim()) nextErrors.content = t('posts.createEventDialog.errors.contentRequired');
    if (!form.startDateTime) nextErrors.startDateTime = t('posts.createEventDialog.errors.startRequired');
    if (!form.endDateTime) nextErrors.endDateTime = t('posts.createEventDialog.errors.endRequired');
    if (form.startDateTime && form.endDateTime && form.endDateTime <= form.startDateTime) {
      nextErrors.endDateTime = t('posts.createEventDialog.errors.endBeforeStart');
    }
    if (!form.location.trim() && !form.onlinePlatform.trim()) {
      nextErrors.location = t('posts.createEventDialog.errors.locationRequired');
    }
    if (!form.registrationUrl.trim()) nextErrors.registrationUrl = t('posts.createEventDialog.errors.registrationRequired');
    else if (!/^https?:\/\//.test(form.registrationUrl.trim()))
      nextErrors.registrationUrl = t('posts.createEventDialog.errors.registrationFormat');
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
      notifySuccess(t('posts.createEventDialog.success'));
      handleClose();
    } catch (error) {
      notifyError(parseApiError(error, t('posts.createEventDialog.createFailed')).message);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth scroll="paper">
      <DialogTitle>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography variant="h6" fontWeight={700}>
              {t('posts.createEventDialog.title')}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {t('posts.createEventDialog.subtitle')}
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
            <Chip icon={<PushPin />} label={t('posts.createEventDialog.pinnedDefault')} color="primary" variant="outlined" size="small" />
            <Chip label={clubName || clubId} variant="outlined" size="small" />
          </Stack>

          <TextField
            label={t('posts.createEventDialog.fields.title')}
            required
            value={form.title}
            onChange={(e) => set('title', e.target.value)}
            error={!!errors.title}
            helperText={errors.title}
            fullWidth
            autoFocus
          />
          <TextField
            label={t('posts.createEventDialog.fields.content')}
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
              label={t('posts.createEventDialog.fields.startDateTime')}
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
              label={t('posts.createEventDialog.fields.endDateTime')}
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
              label={t('posts.createEventDialog.fields.location')}
              value={form.location}
              onChange={(e) => set('location', e.target.value)}
              error={!!errors.location}
              helperText={errors.location ?? t('posts.createEventDialog.fields.locationHelper')}
              fullWidth
            />
            <TextField
              label={t('posts.createEventDialog.fields.onlinePlatform')}
              value={form.onlinePlatform}
              onChange={(e) => set('onlinePlatform', e.target.value)}
              helperText={t('posts.createEventDialog.fields.onlinePlatformHelper')}
              fullWidth
            />
          </Box>

          <TextField
            label={t('posts.createEventDialog.fields.registrationUrl')}
            required
            value={form.registrationUrl}
            onChange={(e) => set('registrationUrl', e.target.value)}
            error={!!errors.registrationUrl}
            helperText={errors.registrationUrl ?? t('posts.createEventDialog.fields.registrationUrlHelper')}
            fullWidth
          />

          <Divider />

          <ImageUploadField
            label={t('posts.createEventDialog.fields.imageLabel')}
            hint={t('posts.createEventDialog.fields.imageHint')}
            aspectRatio="16:9"
            value={form.imageUrl}
            onChange={(url) => set('imageUrl', url)}
          />

          <Box>
            <TextField
              label={t('posts.createEventDialog.fields.attachments')}
              value={form.attachmentUrls}
              onChange={(e) => set('attachmentUrls', e.target.value)}
              multiline
              minRows={3}
              fullWidth
              placeholder={t('posts.createEventDialog.fields.attachmentsPlaceholder')}
            />
            <FormHelperText>{t('posts.createEventDialog.fields.attachmentsHelper')}</FormHelperText>
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={handleClose} disabled={createMutation.isPending}>
          {t('posts.createEventDialog.cancel')}
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={createMutation.isPending}
          startIcon={createMutation.isPending ? <CircularProgress size={16} color="inherit" /> : undefined}
        >
          {createMutation.isPending ? t('posts.createEventDialog.submitting') : t('posts.createEventDialog.submit')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
