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
  IconButton,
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
  Add,
  ArrowBack,
  BusinessCenter,
  CalendarMonth,
  Delete,
  EmojiEvents,
  Groups,
  LinkOutlined,
  LocationOn,
  People,
  PublicOutlined,
  PublishOutlined,
  SaveOutlined,
  WorkspacePremium
} from '@mui/icons-material';
import { alpha } from '@mui/material/styles';
import ImageUploadField from 'shared/ui/components/ImageUploadField';
import { useNavigate, useParams } from 'react-router-dom';
import { useClubManagerAreaPrefix } from 'shared/hooks/useClubManagerBasePath';
import { notifyError, notifySuccess } from 'utils/notification';
import { parseApiError } from 'shared/api/error';
import { useCompetition, useCreateCompetition, useUpdateCompetition } from '../index';
import { useManagedClubs } from 'features/admin/clubs';
import type { CreateCompetitionPayload, LocationType, PrizeTier, PublishMode, TeamFormat } from '../model/types';

// ── Helpers ────────────────────────────────────────────────────────────────
const COMPETITION_TAGS = [
  'technology',
  'ai',
  'web',
  'mobile',
  'security',
  'data',
  'iot',
  'gaming',
  'design',
  'business',
  'research'
] as const;

type ClubScope = 'open' | 'club';

type FormState = {
  // Scope
  clubScope: ClubScope;
  clubId: string;
  // General
  bannerUrl: string;
  title: string;
  shortDescription: string;
  description: string;
  tags: string[];
  organizationId: string;
  organizationName: string;
  // Timeline
  startDatetime: string;
  endDatetime: string;
  registrationStartDate: string;
  registrationDeadline: string;
  submissionDeadline: string;
  resultAnnouncementDate: string;
  // Location
  locationType: LocationType;
  venue: string;
  venueAddress: string;
  meetingUrl: string;
  // Team
  teamFormat: TeamFormat;
  unlimitedTeams: boolean;
  maxTeams: string;
  unlimitedParticipants: boolean;
  maxParticipants: string;
  minTeamSize: string;
  maxTeamSize: string;
  // Prize
  prizeDescription: string;
  prizeTiers: PrizeTier[];
  // Fee & approval
  isFree: boolean;
  registrationFee: string;
  requiresApproval: boolean;
  // Publish
  publishMode: PublishMode;
  scheduledPublishAt: string;
};

type FormErrors = Partial<Record<keyof FormState, string>>;

const defaultForm = (): FormState => ({
  clubScope: 'open',
  clubId: '',
  bannerUrl: '',
  title: '',
  shortDescription: '',
  description: '',
  tags: [],
  organizationId: '',
  organizationName: '',
  startDatetime: '',
  endDatetime: '',
  registrationStartDate: '',
  registrationDeadline: '',
  submissionDeadline: '',
  resultAnnouncementDate: '',
  locationType: 'in_person',
  venue: '',
  venueAddress: '',
  meetingUrl: '',
  teamFormat: 'team',
  unlimitedTeams: true,
  maxTeams: '',
  unlimitedParticipants: true,
  maxParticipants: '',
  minTeamSize: '2',
  maxTeamSize: '5',
  prizeDescription: '',
  prizeTiers: [{ rank: 1, title: 'Giải Nhất', amount: 0, currency: 'VNĐ' }],
  isFree: true,
  registrationFee: '',
  requiresApproval: false,
  publishMode: 'draft',
  scheduledPublishAt: ''
});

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
    <Card
      variant="outlined"
      sx={{
        borderRadius: 3,
        borderColor: 'divider',
        overflow: 'hidden'
      }}
    >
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

// ── Prize tier row ─────────────────────────────────────────────────────────
function PrizeTierRow({
  tier,
  onUpdate,
  onRemove
}: {
  tier: PrizeTier;
  idx: number;
  onUpdate: (updates: Partial<PrizeTier>) => void;
  onRemove: () => void;
}) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: '80px 1fr 160px 40px',
        gap: 1.5,
        alignItems: 'flex-start'
      }}
    >
      <TextField
        label="Hạng"
        type="number"
        value={tier.rank}
        onChange={(e) => onUpdate({ rank: Number(e.target.value) })}
        inputProps={{ min: 1 }}
        size="small"
      />
      <TextField
        label="Tên giải"
        value={tier.title}
        onChange={(e) => onUpdate({ title: e.target.value })}
        size="small"
        placeholder="Giải Nhất, Runner-up..."
      />
      <TextField
        label="Giá trị"
        type="number"
        value={tier.amount}
        onChange={(e) => onUpdate({ amount: Number(e.target.value) })}
        size="small"
        inputProps={{ min: 0 }}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <Select
                value={tier.currency}
                onChange={(e) => onUpdate({ currency: e.target.value })}
                variant="standard"
                disableUnderline
                sx={{ fontSize: '0.75rem', minWidth: 40 }}
              >
                {['VNĐ', 'USD'].map((c) => (
                  <MenuItem key={c} value={c}>
                    {c}
                  </MenuItem>
                ))}
              </Select>
            </InputAdornment>
          )
        }}
      />
      <IconButton size="small" color="error" onClick={onRemove} sx={{ mt: 0.5 }}>
        <Delete fontSize="small" />
      </IconButton>
    </Box>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────
export default function CompetitionFormPage() {
  const navigate = useNavigate();
  const base = useClubManagerAreaPrefix();
  const { competitionId } = useParams<{ competitionId: string }>();
  const isEdit = !!competitionId;

  const { data: existing, isLoading: existingLoading } = useCompetition(competitionId ?? '');
  const { data: clubs = [] } = useManagedClubs();
  const createMutation = useCreateCompetition();
  const updateMutation = useUpdateCompetition();

  const [form, setForm] = useState<FormState>(defaultForm);
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (existing) {
      setForm((prev) => ({
        ...prev,
        title: existing.name,
        shortDescription: existing.shortDescription ?? '',
        description: existing.description ?? '',
        bannerUrl: existing.bannerUrl ?? '',
        tags: existing.tags ?? [],
        clubId: existing.clubId ?? '',
        clubScope: existing.clubId ? 'club' : 'open',
        startDatetime: existing.startDate?.slice(0, 16) ?? '',
        endDatetime: existing.endDate?.slice(0, 16) ?? '',
        registrationDeadline: existing.registrationDeadline?.slice(0, 16) ?? '',
        registrationStartDate: existing.registrationStartDate?.slice(0, 16) ?? '',
        submissionDeadline: existing.submissionDeadline?.slice(0, 16) ?? '',
        resultAnnouncementDate: existing.resultAnnouncementDate?.slice(0, 16) ?? '',
        locationType: existing.locationType ?? 'in_person',
        venue: existing.venue ?? '',
        venueAddress: existing.venueAddress ?? '',
        meetingUrl: existing.meetingUrl ?? '',
        teamFormat: existing.teamFormat ?? 'team',
        unlimitedTeams: existing.maxTeams == null,
        maxTeams: existing.maxTeams?.toString() ?? '',
        unlimitedParticipants: existing.maxParticipants == null,
        maxParticipants: existing.maxParticipants?.toString() ?? '',
        minTeamSize: existing.minTeamSize.toString(),
        maxTeamSize: existing.maxTeamSize.toString(),
        prizeDescription: existing.prizeDescription ?? '',
        prizeTiers: existing.prizeTiers?.length ? existing.prizeTiers : prev.prizeTiers,
        isFree: existing.isFree ?? true,
        registrationFee: existing.registrationFee?.toString() ?? '',
        requiresApproval: existing.requiresApproval ?? false
      }));
    }
  }, [existing]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((p) => ({ ...p, [key]: value }));
    if (key in errors) setErrors((p) => ({ ...p, [key]: undefined }));
  };

  const validate = (): boolean => {
    const e: FormErrors = {};
    if (!form.title.trim()) e.title = 'Tiêu đề không được để trống.';
    if (!form.startDatetime) e.startDatetime = 'Bắt buộc.';
    if (!form.endDatetime) e.endDatetime = 'Bắt buộc.';
    if (form.startDatetime && form.endDatetime && form.endDatetime <= form.startDatetime) {
      e.endDatetime = 'Ngày kết thúc phải sau ngày bắt đầu.';
    }
    if (form.clubScope === 'club' && !form.clubId) e.clubId = 'Chọn câu lạc bộ.';
    if (form.locationType !== 'online' && !form.venue.trim()) e.venue = 'Địa điểm bắt buộc khi không phải online.';
    if (form.locationType !== 'in_person' && !form.meetingUrl.trim()) e.meetingUrl = 'Link họp bắt buộc với hình thức online/hybrid.';
    if (!form.isFree && !form.registrationFee) e.registrationFee = 'Nhập phí đăng ký.';
    if (form.publishMode === 'scheduled') {
      if (!form.scheduledPublishAt) e.scheduledPublishAt = 'Chọn thời điểm đăng.';
      else if (new Date(form.scheduledPublishAt) <= new Date()) e.scheduledPublishAt = 'Phải sau thời điểm hiện tại.';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    const payload: CreateCompetitionPayload = {
      title: form.title.trim(),
      shortDescription: form.shortDescription.trim() || undefined,
      description: form.description.trim() || undefined,
      bannerUrl: form.bannerUrl.trim() || undefined,
      tags: form.tags.length > 0 ? form.tags : undefined,
      organizationId: form.organizationId || undefined,
      organizationName: form.organizationName || undefined,
      startDatetime: new Date(form.startDatetime).toISOString(),
      endDatetime: new Date(form.endDatetime).toISOString(),
      registrationStartDate: form.registrationStartDate ? new Date(form.registrationStartDate).toISOString() : undefined,
      registrationDeadline: form.registrationDeadline ? new Date(form.registrationDeadline).toISOString() : undefined,
      submissionDeadline: form.submissionDeadline ? new Date(form.submissionDeadline).toISOString() : undefined,
      resultAnnouncementDate: form.resultAnnouncementDate ? new Date(form.resultAnnouncementDate).toISOString() : undefined,
      locationType: form.locationType,
      venue: form.locationType !== 'online' ? form.venue.trim() : undefined,
      venueAddress: form.locationType !== 'online' ? form.venueAddress.trim() : undefined,
      meetingUrl: form.locationType !== 'in_person' ? form.meetingUrl.trim() : undefined,
      teamFormat: form.teamFormat,
      minTeamSize: Number(form.minTeamSize),
      maxTeamSize: Number(form.maxTeamSize),
      maxTeams: form.unlimitedTeams ? null : Number(form.maxTeams),
      maxParticipants: form.unlimitedParticipants ? null : Number(form.maxParticipants),
      prizeDescription: form.prizeDescription.trim() || undefined,
      prizeTiers: form.prizeTiers.filter((t) => t.amount > 0),
      isFree: form.isFree,
      registrationFee: !form.isFree && form.registrationFee ? Number(form.registrationFee) : undefined,
      requiresApproval: form.requiresApproval,
      publishMode: form.publishMode,
      scheduledPublishAt: form.publishMode === 'scheduled' ? new Date(form.scheduledPublishAt).toISOString() : undefined
    };

    const resolvedClubId = form.clubScope === 'club' ? form.clubId : '';
    const legacyInput = {
      name: payload.title,
      description: payload.description ?? '',
      startDate: payload.startDatetime,
      endDate: payload.endDatetime,
      registrationDeadline: payload.registrationDeadline ?? payload.endDatetime,
      maxTeams: payload.maxTeams ?? undefined,
      maxTeamSize: payload.maxTeamSize,
      minTeamSize: payload.minTeamSize,
      bannerUrl: payload.bannerUrl,
      clubId: resolvedClubId
    };

    try {
      if (isEdit && competitionId) {
        const { clubId: _clubId, ...updateInput } = legacyInput;
        void _clubId; // Explicitly use the variable to satisfy linter
        await updateMutation.mutateAsync({ competitionId, input: updateInput });
        notifySuccess('Cập nhật cuộc thi thành công.');
      } else {
        const createInput = legacyInput;
        await createMutation.mutateAsync(createInput);
        notifySuccess('Tạo cuộc thi thành công.');
      }
      navigate(`${base}/competitions`);
    } catch (error) {
      notifyError(parseApiError(error, isEdit ? 'Cập nhật thất bại.' : 'Tạo cuộc thi thất bại.').message);
    }
  };

  const isMutating = createMutation.isPending || updateMutation.isPending;
  const submitLabel =
    form.publishMode === 'draft'
      ? isEdit
        ? 'Lưu thay đổi'
        : 'Lưu nháp'
      : form.publishMode === 'scheduled'
        ? 'Hẹn giờ đăng'
        : isEdit
          ? 'Cập nhật'
          : 'Xuất bản ngay';
  const submitIcon = form.publishMode === 'draft' ? <SaveOutlined /> : <PublishOutlined />;

  if (isEdit && existingLoading) {
    return (
      <Stack alignItems="center" sx={{ py: 8 }}>
        <CircularProgress />
      </Stack>
    );
  }

  const selectedClub = clubs.find((c) => c.id === form.clubId);

  return (
    <Stack spacing={0} sx={{ pt: 2, pb: 6 }}>
      {/* ── Breadcrumb back ── */}
      <Box sx={{ mb: 2 }}>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate(`${base}/competitions`)}
          variant="text"
          color="inherit"
          sx={{ textTransform: 'none', fontWeight: 500, color: 'text.secondary', px: 0 }}
        >
          Cuộc thi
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
            {isEdit ? 'Chỉnh sửa cuộc thi' : 'Tạo cuộc thi mới'}
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            {isEdit ? 'Cập nhật thông tin cuộc thi.' : 'Thiết lập cuộc thi / sự kiện thi đấu mới cho cộng đồng.'}
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={isMutating ? <CircularProgress size={16} color="inherit" /> : submitIcon}
          onClick={handleSubmit}
          disabled={isMutating}
          size="large"
          sx={{ borderRadius: 2.5, textTransform: 'none', fontWeight: 700, px: 3, whiteSpace: 'nowrap' }}
        >
          {isMutating ? 'Đang lưu...' : submitLabel}
        </Button>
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
        {/* ════════════════ Left column ════════════════ */}
        <Stack spacing={3}>
          {/* ── Section: General info ── */}
          <SectionCard icon={<EmojiEvents />} title="Thông tin chung" color="warning">
            <Stack spacing={3}>
              <ImageUploadField
                label="Banner cuộc thi"
                hint="Ảnh bìa tỉ lệ 16:9 — khuyến nghị 1200 × 675 px"
                aspectRatio="16:9"
                value={form.bannerUrl}
                onChange={(url) => set('bannerUrl', url)}
              />
              <TextField
                label="Tiêu đề cuộc thi"
                required
                value={form.title}
                onChange={(e) => set('title', e.target.value)}
                error={!!errors.title}
                helperText={errors.title}
                fullWidth
                placeholder="Vd: Hackathon HCMUT 2026"
              />
              <TextField
                label="Mô tả ngắn"
                value={form.shortDescription}
                onChange={(e) => set('shortDescription', e.target.value)}
                fullWidth
                placeholder="Một câu tóm tắt nổi bật về cuộc thi..."
              />
              <TextField
                label="Mô tả đầy đủ"
                value={form.description}
                onChange={(e) => set('description', e.target.value)}
                multiline
                minRows={5}
                fullWidth
                placeholder="Thể lệ, yêu cầu, tiêu chí chấm điểm..."
              />

              {/* Tags */}
              <Box>
                <Typography variant="body2" fontWeight={600} sx={{ mb: 1.5 }}>
                  Chủ đề / Tags
                </Typography>
                <Stack direction="row" flexWrap="wrap" gap={1}>
                  {COMPETITION_TAGS.map((tag) => {
                    const selected = form.tags.includes(tag);
                    return (
                      <Chip
                        key={tag}
                        label={tag}
                        size="small"
                        clickable
                        color={selected ? 'primary' : 'default'}
                        variant={selected ? 'filled' : 'outlined'}
                        onClick={() => set('tags', selected ? form.tags.filter((t) => t !== tag) : [...form.tags, tag])}
                      />
                    );
                  })}
                </Stack>
              </Box>
            </Stack>
          </SectionCard>

          {/* ── Section: Timeline ── */}
          <SectionCard icon={<CalendarMonth />} title="Mốc thời gian" color="primary">
            <Stack spacing={3}>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2.5 }}>
                <TextField
                  label="Bắt đầu sự kiện *"
                  type="datetime-local"
                  value={form.startDatetime}
                  onChange={(e) => set('startDatetime', e.target.value)}
                  error={!!errors.startDatetime}
                  helperText={errors.startDatetime}
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                />
                <TextField
                  label="Kết thúc sự kiện *"
                  type="datetime-local"
                  value={form.endDatetime}
                  onChange={(e) => set('endDatetime', e.target.value)}
                  error={!!errors.endDatetime}
                  helperText={errors.endDatetime}
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                />
              </Box>

              <Divider>
                <Typography variant="caption" color="text.secondary" sx={{ px: 1 }}>
                  Tuỳ chọn
                </Typography>
              </Divider>

              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2.5 }}>
                <TextField
                  label="Mở đăng ký"
                  type="datetime-local"
                  value={form.registrationStartDate}
                  onChange={(e) => set('registrationStartDate', e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                />
                <TextField
                  label="Hạn đăng ký"
                  type="datetime-local"
                  value={form.registrationDeadline}
                  onChange={(e) => set('registrationDeadline', e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                />
                <TextField
                  label="Hạn nộp bài"
                  type="datetime-local"
                  value={form.submissionDeadline}
                  onChange={(e) => set('submissionDeadline', e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                />
                <TextField
                  label="Công bố kết quả"
                  type="datetime-local"
                  value={form.resultAnnouncementDate}
                  onChange={(e) => set('resultAnnouncementDate', e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                />
              </Box>
            </Stack>
          </SectionCard>

          {/* ── Section: Location ── */}
          <SectionCard icon={<LocationOn />} title="Địa điểm" color="success">
            <Stack spacing={3}>
              <Box>
                <Typography variant="body2" fontWeight={600} sx={{ mb: 1.5 }}>
                  Hình thức tổ chức
                </Typography>
                <ToggleButtonGroup
                  exclusive
                  value={form.locationType}
                  onChange={(_, v) => {
                    if (v) set('locationType', v as LocationType);
                  }}
                  size="small"
                  sx={{ '& .MuiToggleButton-root': { px: 2.5, textTransform: 'none', fontWeight: 600 } }}
                >
                  <ToggleButton value="in_person">Trực tiếp</ToggleButton>
                  <ToggleButton value="online">Online</ToggleButton>
                  <ToggleButton value="hybrid">Hybrid</ToggleButton>
                </ToggleButtonGroup>
              </Box>

              {form.locationType !== 'online' && (
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2.5 }}>
                  <TextField
                    label="Tên địa điểm *"
                    value={form.venue}
                    onChange={(e) => set('venue', e.target.value)}
                    error={!!errors.venue}
                    helperText={errors.venue}
                    placeholder="Vd: Hội trường A3, HCMUT"
                    fullWidth
                  />
                  <TextField
                    label="Địa chỉ"
                    value={form.venueAddress}
                    onChange={(e) => set('venueAddress', e.target.value)}
                    placeholder="268 Lý Thường Kiệt, Q.10, TP.HCM"
                    fullWidth
                  />
                </Box>
              )}

              {form.locationType !== 'in_person' && (
                <TextField
                  label="Link họp online *"
                  value={form.meetingUrl}
                  onChange={(e) => set('meetingUrl', e.target.value)}
                  error={!!errors.meetingUrl}
                  helperText={errors.meetingUrl}
                  placeholder="https://meet.google.com/..."
                  fullWidth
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

          {/* ── Section: Prizes ── */}
          <SectionCard icon={<WorkspacePremium />} title="Giải thưởng" color="secondary">
            <Stack spacing={3}>
              <TextField
                label="Mô tả giải thưởng tổng quan"
                value={form.prizeDescription}
                onChange={(e) => set('prizeDescription', e.target.value)}
                multiline
                rows={2}
                fullWidth
                placeholder="Vd: Tổng giá trị giải thưởng lên đến 50 triệu đồng..."
              />

              <Box>
                <Typography variant="body2" fontWeight={600} sx={{ mb: 2 }}>
                  Bảng giải thưởng
                </Typography>
                <Stack spacing={2}>
                  {form.prizeTiers.map((tier, idx) => (
                    <PrizeTierRow
                      key={idx}
                      tier={tier}
                      idx={idx}
                      onUpdate={(updates) => {
                        const updated = form.prizeTiers.map((t, i) => (i === idx ? { ...t, ...updates } : t));
                        set('prizeTiers', updated);
                      }}
                      onRemove={() =>
                        set(
                          'prizeTiers',
                          form.prizeTiers.filter((_, i) => i !== idx)
                        )
                      }
                    />
                  ))}
                </Stack>
              </Box>

              <Button
                size="small"
                startIcon={<Add />}
                variant="outlined"
                onClick={() =>
                  set('prizeTiers', [...form.prizeTiers, { rank: form.prizeTiers.length + 1, title: '', amount: 0, currency: 'VNĐ' }])
                }
                sx={{ alignSelf: 'flex-start', textTransform: 'none', borderRadius: 2 }}
              >
                Thêm hạng giải
              </Button>
            </Stack>
          </SectionCard>
        </Stack>

        {/* ════════════════ Right column ════════════════ */}
        <Stack spacing={3}>
          {/* ── Section: Scope / Ownership ── */}
          <SectionCard icon={<BusinessCenter />} title="Phạm vi tổ chức" color="info">
            <Stack spacing={2.5}>
              <Typography variant="body2" color="text.secondary">
                Cuộc thi có thể do một CLB tổ chức và quản lý, hoặc mở tự do cho tất cả mọi người tham gia.
              </Typography>

              {/* Choice cards */}
              <Stack spacing={1.5}>
                {/* Open */}
                <Box
                  onClick={() => set('clubScope', 'open')}
                  sx={(theme) => ({
                    p: 2,
                    borderRadius: 2.5,
                    border: '2px solid',
                    borderColor: form.clubScope === 'open' ? 'primary.main' : 'divider',
                    bgcolor: form.clubScope === 'open' ? alpha(theme.palette.primary.main, 0.04) : 'transparent',
                    cursor: 'pointer',
                    transition: 'all 0.15s',
                    '&:hover': { borderColor: 'primary.main' }
                  })}
                >
                  <Stack direction="row" alignItems="center" spacing={1.5}>
                    <Box
                      sx={(theme) => ({
                        width: 40,
                        height: 40,
                        borderRadius: 2,
                        bgcolor: alpha(theme.palette.info.main, 0.12),
                        color: 'info.main',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      })}
                    >
                      <PublicOutlined />
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body2" fontWeight={700}>
                        Mở cho tất cả
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Không gắn với CLB cụ thể. Mọi người đều có thể tham gia.
                      </Typography>
                    </Box>
                    <Radio checked={form.clubScope === 'open'} onChange={() => set('clubScope', 'open')} size="small" sx={{ p: 0 }} />
                  </Stack>
                </Box>

                {/* Club-specific */}
                <Box
                  onClick={() => set('clubScope', 'club')}
                  sx={(theme) => ({
                    p: 2,
                    borderRadius: 2.5,
                    border: '2px solid',
                    borderColor: form.clubScope === 'club' ? 'primary.main' : 'divider',
                    bgcolor: form.clubScope === 'club' ? alpha(theme.palette.primary.main, 0.04) : 'transparent',
                    cursor: 'pointer',
                    transition: 'all 0.15s',
                    '&:hover': { borderColor: 'primary.main' }
                  })}
                >
                  <Stack direction="row" alignItems="center" spacing={1.5}>
                    <Box
                      sx={(theme) => ({
                        width: 40,
                        height: 40,
                        borderRadius: 2,
                        bgcolor: alpha(theme.palette.primary.main, 0.12),
                        color: 'primary.main',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      })}
                    >
                      <Groups />
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body2" fontWeight={700}>
                        Thuộc câu lạc bộ
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Cuộc thi do một CLB tổ chức, quản lý trong trang CLB đó.
                      </Typography>
                    </Box>
                    <Radio checked={form.clubScope === 'club'} onChange={() => set('clubScope', 'club')} size="small" sx={{ p: 0 }} />
                  </Stack>
                </Box>
              </Stack>

              {/* Club picker */}
              {form.clubScope === 'club' && (
                <Box>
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
                                <Avatar
                                  src={club.logoUrl ?? undefined}
                                  sx={{ width: 32, height: 32, fontSize: '0.85rem', borderRadius: 1.5 }}
                                >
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
                            bgcolor: alpha(theme.palette.primary.main, 0.05),
                            border: '1px solid',
                            borderColor: alpha(theme.palette.primary.main, 0.2),
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.5
                          })}
                        >
                          <Avatar
                            src={selectedClub.logoUrl ?? undefined}
                            sx={{ width: 38, height: 38, fontSize: '1rem', borderRadius: 1.5 }}
                          >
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
                </Box>
              )}
            </Stack>
          </SectionCard>

          {/* ── Section: Team format ── */}
          <SectionCard icon={<People />} title="Định dạng đội" color="primary">
            <Stack spacing={2.5}>
              <FormControl fullWidth size="small">
                <InputLabel>Thể thức thi đấu</InputLabel>
                <Select label="Thể thức thi đấu" value={form.teamFormat} onChange={(e) => set('teamFormat', e.target.value as TeamFormat)}>
                  <MenuItem value="solo">Cá nhân (Solo)</MenuItem>
                  <MenuItem value="team">Đội nhóm (Team)</MenuItem>
                  <MenuItem value="both">Cả hai đều được</MenuItem>
                </Select>
              </FormControl>

              {form.teamFormat !== 'solo' && (
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                  <TextField
                    label="Min người/đội"
                    type="number"
                    value={form.minTeamSize}
                    onChange={(e) => set('minTeamSize', e.target.value)}
                    inputProps={{ min: 1 }}
                    size="small"
                    fullWidth
                  />
                  <TextField
                    label="Max người/đội"
                    type="number"
                    value={form.maxTeamSize}
                    onChange={(e) => set('maxTeamSize', e.target.value)}
                    inputProps={{ min: 1 }}
                    size="small"
                    fullWidth
                  />
                </Box>
              )}

              <Divider />

              <FormControlLabel
                control={<Switch checked={form.unlimitedTeams} onChange={(e) => set('unlimitedTeams', e.target.checked)} size="small" />}
                label={
                  <Box>
                    <Typography variant="body2" fontWeight={600}>
                      Không giới hạn số đội
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Bất kỳ ai đều có thể đăng ký
                    </Typography>
                  </Box>
                }
                sx={{ alignItems: 'flex-start', mx: 0 }}
              />
              {!form.unlimitedTeams && (
                <TextField
                  label="Số đội tối đa"
                  type="number"
                  value={form.maxTeams}
                  onChange={(e) => set('maxTeams', e.target.value)}
                  inputProps={{ min: 1 }}
                  size="small"
                  fullWidth
                />
              )}

              <FormControlLabel
                control={
                  <Switch
                    checked={form.unlimitedParticipants}
                    onChange={(e) => set('unlimitedParticipants', e.target.checked)}
                    size="small"
                  />
                }
                label={
                  <Box>
                    <Typography variant="body2" fontWeight={600}>
                      Không giới hạn người
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Không giới hạn tổng số người
                    </Typography>
                  </Box>
                }
                sx={{ alignItems: 'flex-start', mx: 0 }}
              />
              {!form.unlimitedParticipants && (
                <TextField
                  label="Số người tối đa"
                  type="number"
                  value={form.maxParticipants}
                  onChange={(e) => set('maxParticipants', e.target.value)}
                  inputProps={{ min: 1 }}
                  size="small"
                  fullWidth
                />
              )}
            </Stack>
          </SectionCard>

          {/* ── Section: Fee & approval ── */}
          <SectionCard icon={<WorkspacePremium />} title="Phí & Duyệt đăng ký" color="success">
            <Stack spacing={2.5}>
              <FormControlLabel
                control={<Switch checked={form.isFree} onChange={(e) => set('isFree', e.target.checked)} />}
                label={
                  <Box>
                    <Typography variant="body2" fontWeight={600}>
                      Miễn phí tham gia
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Không thu phí đăng ký
                    </Typography>
                  </Box>
                }
                sx={{ alignItems: 'flex-start', mx: 0 }}
              />
              {!form.isFree && (
                <TextField
                  label="Phí đăng ký"
                  type="number"
                  value={form.registrationFee}
                  onChange={(e) => set('registrationFee', e.target.value)}
                  error={!!errors.registrationFee}
                  helperText={errors.registrationFee}
                  inputProps={{ min: 0 }}
                  fullWidth
                  InputProps={{
                    endAdornment: <InputAdornment position="end">VNĐ</InputAdornment>
                  }}
                />
              )}
              <Divider />
              <FormControlLabel
                control={<Switch checked={form.requiresApproval} onChange={(e) => set('requiresApproval', e.target.checked)} />}
                label={
                  <Box>
                    <Typography variant="body2" fontWeight={600}>
                      Yêu cầu phê duyệt
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Admin cần duyệt từng đăng ký
                    </Typography>
                  </Box>
                }
                sx={{ alignItems: 'flex-start', mx: 0 }}
              />
            </Stack>
          </SectionCard>

          {/* ── Section: Publish ── */}
          <SectionCard icon={<PublishOutlined />} title="Xuất bản" color="secondary">
            <Stack spacing={2}>
              <RadioGroup value={form.publishMode} onChange={(e) => set('publishMode', e.target.value as PublishMode)}>
                {[
                  {
                    value: 'draft',
                    label: 'Lưu nháp',
                    desc: 'Chưa công khai, tiếp tục chỉnh sửa'
                  },
                  {
                    value: 'publish_now',
                    label: 'Xuất bản ngay',
                    desc: 'Hiển thị ngay cho người tham gia'
                  },
                  {
                    value: 'scheduled',
                    label: 'Hẹn giờ đăng',
                    desc: 'Tự động công khai vào thời điểm chỉ định'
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

              {form.publishMode === 'scheduled' && (
                <TextField
                  label="Thời điểm đăng *"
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
          </SectionCard>
        </Stack>
      </Box>
    </Stack>
  );
}
