import { useEffect, useState } from 'react';
import {
  Avatar,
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
  InputAdornment,
  InputLabel,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  Stack,
  Switch,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography
} from '@mui/material';
import {
  ArrowBack,
  BusinessCenter,
  CalendarMonth,
  Event,
  LinkOutlined,
  LocationOn,
  PeopleAlt,
  PublishOutlined,
  SaveOutlined
} from '@mui/icons-material';
import { alpha } from '@mui/material/styles';
import ImageUploadField from 'shared/ui/components/ImageUploadField';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useClubManagerAreaPrefix } from 'shared/hooks/useClubManagerBasePath';
import { notifyError, notifySuccess } from 'utils/notification';
import { parseApiError } from 'shared/api/error';
import { useManagedClubs } from '../../clubs';
import { useEvent, useCreateEvent, useUpdateEvent } from '../index';
import type { CreateEventInput, EventLocationType, EventType } from '../model/types';

// ── Data ───────────────────────────────────────────────────────────────────
const EVENT_TYPES: Array<{ value: EventType; label: string }> = [
  { value: 'workshop', label: 'Workshop' },
  { value: 'seminar', label: 'Seminar' },
  { value: 'competition', label: 'Competition' },
  { value: 'networking', label: 'Networking' },
  { value: 'social', label: 'Social' },
  { value: 'other', label: 'Khác' }
];

// ── Section card ───────────────────────────────────────────────────────────
function SectionCard({
  icon,
  title,
  color = 'primary',
  children
}: {
  icon: React.ReactNode;
  title: string;
  color?: 'primary' | 'secondary' | 'warning' | 'success' | 'info' | 'error';
  children: React.ReactNode;
}) {
  return (
    <Card variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden' }}>
      <Box
        sx={(theme) => ({
          px: 3,
          py: 2,
          bgcolor: alpha(theme.palette[color].main, 0.05),
          borderBottom: '1px solid',
          borderColor: 'divider',
          display: 'flex',
          alignItems: 'center',
          gap: 1.5
        })}
      >
        <Box
          sx={(theme) => ({
            width: 36,
            height: 36,
            borderRadius: 2,
            bgcolor: alpha(theme.palette[color].main, 0.15),
            color: `${color}.main`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            '& svg': { fontSize: '1.1rem' }
          })}
        >
          {icon}
        </Box>
        <Typography variant="subtitle1" fontWeight={700}>
          {title}
        </Typography>
      </Box>
      <CardContent sx={{ p: 3 }}>{children}</CardContent>
    </Card>
  );
}

// ── Types ──────────────────────────────────────────────────────────────────
type FormState = Omit<CreateEventInput, 'startAt' | 'endAt'> & {
  startAt: string;
  endAt: string;
  maxParticipantsEnabled: boolean;
  publishMode: 'draft' | 'publish_now';
};

type FormErrors = Partial<Record<keyof FormState, string>>;

const defaultForm = (): FormState => ({
  title: '',
  description: '',
  type: 'workshop',
  locationType: 'offline',
  location: '',
  onlineUrl: '',
  startAt: '',
  endAt: '',
  maxParticipants: undefined,
  maxParticipantsEnabled: false,
  bannerUrl: '',
  clubId: '',
  publishMode: 'draft'
});

// ── Main ───────────────────────────────────────────────────────────────────
export default function EventFormPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const base = useClubManagerAreaPrefix();
  const { eventId } = useParams<{ eventId: string }>();
  const isEdit = !!eventId;

  const { data: clubs = [] } = useManagedClubs();
  const { data: existingEvent, isLoading: eventLoading } = useEvent(eventId ?? '');
  const createMutation = useCreateEvent();
  const updateMutation = useUpdateEvent();

  const [form, setForm] = useState<FormState>(defaultForm);
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (existingEvent) {
      setForm({
        title: existingEvent.title,
        description: existingEvent.description,
        type: existingEvent.type,
        locationType: existingEvent.locationType,
        location: existingEvent.location ?? '',
        onlineUrl: existingEvent.onlineUrl ?? '',
        startAt: existingEvent.startAt.slice(0, 16),
        endAt: existingEvent.endAt.slice(0, 16),
        maxParticipants: existingEvent.maxParticipants ?? undefined,
        maxParticipantsEnabled: !!existingEvent.maxParticipants,
        bannerUrl: existingEvent.bannerUrl ?? '',
        clubId: existingEvent.clubId,
        publishMode: 'publish_now'
      });
    } else if (clubs.length > 0 && !form.clubId) {
      setForm((prev) => ({ ...prev, clubId: clubs[0].id }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [existingEvent, clubs]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (key in errors) setErrors((p) => ({ ...p, [key]: undefined }));
  };

  const validate = (): boolean => {
    const e: FormErrors = {};
    if (!form.title.trim()) e.title = 'Tiêu đề không được để trống.';
    if (!form.startAt) e.startAt = 'Bắt buộc.';
    if (!form.endAt) e.endAt = 'Bắt buộc.';
    if (form.startAt && form.endAt && form.endAt <= form.startAt) {
      e.endAt = 'Ngày kết thúc phải sau ngày bắt đầu.';
    }
    if (!form.clubId) e.clubId = 'Chọn câu lạc bộ tổ chức.';
    if ((form.locationType === 'offline' || form.locationType === 'hybrid') && !form.location?.trim()) {
      e.location = 'Địa điểm bắt buộc.';
    }
    if ((form.locationType === 'online' || form.locationType === 'hybrid') && !form.onlineUrl?.trim()) {
      e.onlineUrl = 'Link họp bắt buộc.';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (asDraft = false) => {
    if (!validate()) return;

    const input: CreateEventInput = {
      title: form.title.trim(),
      description: form.description.trim(),
      type: form.type,
      locationType: form.locationType,
      location: form.location?.trim() || undefined,
      onlineUrl: form.onlineUrl?.trim() || undefined,
      startAt: new Date(form.startAt).toISOString(),
      endAt: new Date(form.endAt).toISOString(),
      maxParticipants: form.maxParticipantsEnabled ? form.maxParticipants : undefined,
      bannerUrl: form.bannerUrl?.trim() || undefined,
      clubId: form.clubId
    };

    try {
      if (isEdit && eventId) {
        await updateMutation.mutateAsync({ eventId, input });
        notifySuccess(t('events.form.success.updated'));
      } else {
        await createMutation.mutateAsync(input);
        notifySuccess(asDraft ? t('events.form.success.draft') : t('events.form.success.created'));
      }
      navigate(`${base}/events`);
    } catch (error) {
      notifyError(parseApiError(error, isEdit ? t('events.form.errors.updateFailed') : t('events.form.errors.createFailed')).message);
    }
  };

  const isMutating = createMutation.isPending || updateMutation.isPending;
  const selectedClub = clubs.find((c) => c.id === form.clubId);

  if (isEdit && eventLoading) {
    return (
      <Stack alignItems="center" sx={{ py: 8 }}>
        <CircularProgress />
      </Stack>
    );
  }

  return (
    <Stack spacing={0} sx={{ pt: 2, pb: 6 }}>
      {/* ── Breadcrumb ── */}
      <Box sx={{ mb: 2 }}>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate(`${base}/events`)}
          variant="text"
          color="inherit"
          sx={{ textTransform: 'none', fontWeight: 500, color: 'text.secondary', px: 0 }}
        >
          {t('events.form.backBtn')}
        </Button>
      </Box>

      {/* ── Page header ── */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ sm: 'center' }}
        justifyContent="space-between"
        spacing={2}
        sx={{ mb: 4 }}
      >
        <Box>
          <Typography variant="h3" fontWeight={800} sx={{ lineHeight: 1.2 }}>
            {isEdit ? t('events.form.editTitle') : t('events.form.createTitle')}
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            {isEdit ? t('events.form.editSubtitle') : t('events.form.createSubtitle')}
          </Typography>
        </Box>
        <Stack direction="row" spacing={1.5}>
          {!isEdit && (
            <Button
              variant="outlined"
              startIcon={<SaveOutlined />}
              onClick={() => handleSubmit(true)}
              disabled={isMutating}
              sx={{ borderRadius: 2.5, textTransform: 'none', fontWeight: 600, whiteSpace: 'nowrap' }}
            >
              {t('events.form.saveDraft')}
            </Button>
          )}
          <Button
            variant="contained"
            startIcon={isMutating ? <CircularProgress size={16} color="inherit" /> : <PublishOutlined />}
            onClick={() => handleSubmit(false)}
            disabled={isMutating}
            size="large"
            sx={{ borderRadius: 2.5, textTransform: 'none', fontWeight: 700, px: 3, whiteSpace: 'nowrap' }}
          >
            {isMutating ? t('events.form.saving') : isEdit ? t('competitions.form.submitUpdate') : t('events.form.submit')}
          </Button>
        </Stack>
      </Stack>

      {/* ── Two-column layout ── */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', xl: '1fr 380px' },
          gap: 3,
          alignItems: 'start'
        }}
      >
        {/* ════ Left column ════ */}
        <Stack spacing={3}>
          {/* ── General info ── */}
          <SectionCard icon={<Event />} title="Thông tin sự kiện" color="primary">
            <Stack spacing={3}>
              <ImageUploadField
                label="Ảnh banner sự kiện"
                hint="Ảnh bìa tỉ lệ 16:9 — khuyến nghị 1200 × 675 px"
                aspectRatio="16:9"
                value={form.bannerUrl ?? ''}
                onChange={(url) => set('bannerUrl', url)}
              />
              <TextField
                label="Tiêu đề sự kiện"
                required
                value={form.title}
                onChange={(e) => set('title', e.target.value)}
                error={!!errors.title}
                helperText={errors.title}
                fullWidth
                placeholder="Vd: Workshop React & TypeScript 2026"
              />
              <Box>
                <Typography variant="body2" fontWeight={600} sx={{ mb: 1.5 }}>
                  Loại sự kiện
                </Typography>
                <Stack direction="row" flexWrap="wrap" gap={1}>
                  {EVENT_TYPES.map((t) => (
                    <Chip
                      key={t.value}
                      label={t.label}
                      clickable
                      color={form.type === t.value ? 'primary' : 'default'}
                      variant={form.type === t.value ? 'filled' : 'outlined'}
                      onClick={() => set('type', t.value)}
                      size="small"
                    />
                  ))}
                </Stack>
              </Box>
              <TextField
                label="Mô tả sự kiện"
                required
                value={form.description}
                onChange={(e) => set('description', e.target.value)}
                multiline
                minRows={5}
                fullWidth
                placeholder="Nội dung, lịch trình, điều kiện tham gia..."
              />
            </Stack>
          </SectionCard>

          {/* ── Date & Time ── */}
          <SectionCard icon={<CalendarMonth />} title="Thời gian diễn ra" color="success">
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2.5 }}>
              <TextField
                label="Bắt đầu *"
                type="datetime-local"
                value={form.startAt}
                onChange={(e) => set('startAt', e.target.value)}
                error={!!errors.startAt}
                helperText={errors.startAt}
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
              <TextField
                label="Kết thúc *"
                type="datetime-local"
                value={form.endAt}
                onChange={(e) => set('endAt', e.target.value)}
                error={!!errors.endAt}
                helperText={errors.endAt}
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
            </Box>
          </SectionCard>

          {/* ── Location ── */}
          <SectionCard icon={<LocationOn />} title="Địa điểm" color="warning">
            <Stack spacing={3}>
              <Box>
                <Typography variant="body2" fontWeight={600} sx={{ mb: 1.5 }}>
                  Hình thức tổ chức
                </Typography>
                <ToggleButtonGroup
                  exclusive
                  value={form.locationType}
                  onChange={(_, v) => {
                    if (v) set('locationType', v as EventLocationType);
                  }}
                  size="small"
                  sx={{ '& .MuiToggleButton-root': { px: 2.5, textTransform: 'none', fontWeight: 600 } }}
                >
                  <ToggleButton value="offline">Trực tiếp</ToggleButton>
                  <ToggleButton value="online">Online</ToggleButton>
                  <ToggleButton value="hybrid">Hybrid</ToggleButton>
                </ToggleButtonGroup>
              </Box>

              {(form.locationType === 'offline' || form.locationType === 'hybrid') && (
                <TextField
                  label="Địa chỉ / Tên địa điểm *"
                  value={form.location}
                  onChange={(e) => set('location', e.target.value)}
                  error={!!errors.location}
                  helperText={errors.location}
                  fullWidth
                  placeholder="Vd: Hội trường B4, HCMUT — 268 Lý Thường Kiệt, Q.10"
                />
              )}

              {(form.locationType === 'online' || form.locationType === 'hybrid') && (
                <TextField
                  label="Link họp online *"
                  value={form.onlineUrl}
                  onChange={(e) => set('onlineUrl', e.target.value)}
                  error={!!errors.onlineUrl}
                  helperText={errors.onlineUrl}
                  fullWidth
                  placeholder="https://meet.google.com/..."
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LinkOutlined fontSize="small" />
                      </InputAdornment>
                    )
                  }}
                />
              )}
            </Stack>
          </SectionCard>
        </Stack>

        {/* ════ Right column ════ */}
        <Stack spacing={3}>
          {/* ── Club / Organizer ── */}
          <SectionCard icon={<BusinessCenter />} title="Câu lạc bộ tổ chức" color="info">
            <Stack spacing={2.5}>
              <Typography variant="body2" color="text.secondary">
                Sự kiện này được tổ chức bởi CLB nào? Chọn từ danh sách CLB bạn đang quản lý.
              </Typography>

              {clubs.length === 0 ? (
                <Box
                  sx={(theme) => ({
                    p: 2,
                    borderRadius: 2,
                    textAlign: 'center',
                    bgcolor: alpha(theme.palette.warning.main, 0.06),
                    border: '1px solid',
                    borderColor: alpha(theme.palette.warning.main, 0.3)
                  })}
                >
                  <Typography variant="body2" color="warning.main" fontWeight={600}>
                    Bạn chưa quản lý CLB nào
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Hãy tạo hoặc được phân quyền quản lý CLB trước.
                  </Typography>
                </Box>
              ) : (
                <Stack spacing={1.5}>
                  <FormControl fullWidth error={!!errors.clubId}>
                    <InputLabel>Chọn câu lạc bộ *</InputLabel>
                    <Select
                      label="Chọn câu lạc bộ *"
                      value={form.clubId}
                      onChange={(e) => set('clubId', e.target.value)}
                      renderValue={() =>
                        selectedClub ? (
                          <Stack direction="row" alignItems="center" spacing={1}>
                            <Avatar
                              src={selectedClub.logoUrl ?? undefined}
                              sx={{ width: 22, height: 22, fontSize: '0.7rem', borderRadius: 1 }}
                            >
                              {selectedClub.name.charAt(0)}
                            </Avatar>
                            <Typography variant="body2">{selectedClub.name}</Typography>
                          </Stack>
                        ) : (
                          'Chọn câu lạc bộ...'
                        )
                      }
                    >
                      {clubs.map((club) => (
                        <MenuItem key={club.id} value={club.id}>
                          <Stack direction="row" alignItems="center" spacing={1.5}>
                            <Avatar src={club.logoUrl ?? undefined} sx={{ width: 32, height: 32, fontSize: '0.85rem', borderRadius: 1.5 }}>
                              {club.name.charAt(0)}
                            </Avatar>
                            <Box>
                              <Typography variant="body2" fontWeight={600}>
                                {club.name}
                              </Typography>
                              {club.organizationName && (
                                <Typography variant="caption" color="text.secondary" display="block">
                                  {club.organizationName}
                                </Typography>
                              )}
                            </Box>
                          </Stack>
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.clubId && <FormHelperText>{errors.clubId}</FormHelperText>}
                  </FormControl>

                  {selectedClub && (
                    <Box
                      sx={(theme) => ({
                        p: 2,
                        borderRadius: 2,
                        bgcolor: alpha(theme.palette.info.main, 0.05),
                        border: '1px solid',
                        borderColor: alpha(theme.palette.info.main, 0.2),
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5
                      })}
                    >
                      <Avatar src={selectedClub.logoUrl ?? undefined} sx={{ width: 38, height: 38, fontSize: '1rem', borderRadius: 1.5 }}>
                        {selectedClub.name.charAt(0)}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" fontWeight={700}>
                          {selectedClub.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {selectedClub.memberCount ?? 0} thành viên
                        </Typography>
                      </Box>
                    </Box>
                  )}
                </Stack>
              )}
            </Stack>
          </SectionCard>

          {/* ── Capacity ── */}
          <SectionCard icon={<PeopleAlt />} title="Sức chứa" color="secondary">
            <Stack spacing={2.5}>
              <FormControlLabel
                control={<Switch checked={form.maxParticipantsEnabled} onChange={(e) => set('maxParticipantsEnabled', e.target.checked)} />}
                label={
                  <Box>
                    <Typography variant="body2" fontWeight={600}>
                      Giới hạn số người tham gia
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Khi đủ chỗ, sự kiện sẽ đóng đăng ký
                    </Typography>
                  </Box>
                }
                sx={{ alignItems: 'flex-start', mx: 0 }}
              />
              {form.maxParticipantsEnabled && (
                <TextField
                  label="Số người tối đa"
                  type="number"
                  value={form.maxParticipants ?? ''}
                  onChange={(e) => set('maxParticipants', Number(e.target.value) || undefined)}
                  inputProps={{ min: 1 }}
                  fullWidth
                  InputProps={{
                    endAdornment: <InputAdornment position="end">người</InputAdornment>
                  }}
                />
              )}
            </Stack>
          </SectionCard>

          {/* ── Publish mode ── */}
          <SectionCard icon={<PublishOutlined />} title="Xuất bản" color="primary">
            <Stack spacing={2}>
              <RadioGroup value={form.publishMode} onChange={(e) => set('publishMode', e.target.value as FormState['publishMode'])}>
                {[
                  {
                    value: 'draft',
                    label: 'Lưu nháp',
                    desc: 'Chưa công khai, tiếp tục chỉnh sửa'
                  },
                  {
                    value: 'publish_now',
                    label: 'Xuất bản ngay',
                    desc: 'Thông báo ngay đến thành viên CLB'
                  }
                ].map((opt) => (
                  <FormControlLabel
                    key={opt.value}
                    value={opt.value}
                    control={<Radio size="small" />}
                    label={
                      <Box>
                        <Typography variant="body2" fontWeight={600}>
                          {opt.label}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {opt.desc}
                        </Typography>
                      </Box>
                    }
                    sx={{
                      alignItems: 'flex-start',
                      mx: 0,
                      py: 0.5,
                      '& .MuiRadio-root': { pt: 0.25 }
                    }}
                  />
                ))}
              </RadioGroup>

              <Divider />

              <Stack direction="row" spacing={1.5}>
                {!isEdit && (
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<SaveOutlined />}
                    onClick={() => handleSubmit(true)}
                    disabled={isMutating}
                    sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
                  >
                    {t('events.form.saveDraft')}
                  </Button>
                )}
                <Button
                  fullWidth
                  variant="contained"
                  startIcon={isMutating ? <CircularProgress size={14} color="inherit" /> : <PublishOutlined />}
                  onClick={() => handleSubmit(false)}
                  disabled={isMutating}
                  sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 700 }}
                >
                  {isMutating ? t('events.form.saving') : isEdit ? t('competitions.form.submitUpdate') : t('events.form.submit')}
                </Button>
              </Stack>
            </Stack>
          </SectionCard>
        </Stack>
      </Box>
    </Stack>
  );
}
