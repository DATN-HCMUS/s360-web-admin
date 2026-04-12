import { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  ListItemText,
  MenuItem,
  Select,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import {
  CalendarToday,
  CheckCircleOutline,
  DeleteOutline,
  EditOutlined,
  PersonOutline,
  Place,
  VideoCall,
} from '@mui/icons-material';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import viLocale from '@fullcalendar/core/locales/vi';
import type { DatesSetArg, EventInput } from '@fullcalendar/core';
import { useQuery } from '@tanstack/react-query';
import { hrJobsApi } from 'features/hr/jobs/api/jobsApi';
import { useActiveMembers } from 'features/hr/team';
import {
  useCreateInterviewMutation,
  useDeleteInterviewMutation,
  useGenerateSlotsMutation,
  useInterviews,
  useInterviewStats,
  useUpdateInterviewMutation,
  useUpdateInterviewStatusMutation,
} from '../hooks/useInterviews';
import type { InterviewItem, InterviewStatus } from '../model/types';

type ViewMode = 'calendar' | 'list';
type CreateMode = 'single' | 'slots';
type InterviewStatusFilter = 'all' | InterviewStatus;

const statusColorMap: Record<string, 'default' | 'warning' | 'info' | 'success' | 'error'> = {
  pending_confirmation: 'warning',
  confirmed: 'info',
  reschedule_requested: 'default',
  completed: 'success',
  canceled: 'error',
};

const statusLabelMap: Record<string, string> = {
  pending_confirmation: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  reschedule_requested: 'Yêu cầu dời lịch',
  completed: 'Hoàn thành',
  canceled: 'Đã hủy',
};

const eventColorMap: Record<InterviewStatus, { backgroundColor: string; borderColor: string }> = {
  pending_confirmation: {
    backgroundColor: '#f59e0b',
    borderColor: '#d97706',
  },
  confirmed: {
    backgroundColor: '#3b82f6',
    borderColor: '#1d4ed8',
  },
  reschedule_requested: {
    backgroundColor: '#8b5cf6',
    borderColor: '#6d28d9',
  },
  completed: {
    backgroundColor: '#10b981',
    borderColor: '#059669',
  },
  canceled: {
    backgroundColor: '#ef4444',
    borderColor: '#dc2626',
  },
};

function toDateInputValue(value: Date): string {
  const date = new Date(value);
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function toIsoDateTime(date: string, time: string): string {
  const [year, month, day] = date.split('-').map((part) => Number(part));
  const [hour, minute] = time.split(':').map((part) => Number(part));

  const localDateTime = new Date(year, month - 1, day, hour, minute, 0, 0);
  return localDateTime.toISOString();
}

function toUtcDateAndTime(date: string, time: string): { date: string; time: string } {
  const iso = toIsoDateTime(date, time);
  return {
    date: iso.slice(0, 10),
    time: iso.slice(11, 16),
  };
}

function addMinutesToIso(isoDateTime: string, minutes: number): string {
  const start = new Date(isoDateTime);
  if (Number.isNaN(start.getTime())) {
    return isoDateTime;
  }

  return new Date(start.getTime() + minutes * 60000).toISOString();
}

function isInterviewableCandidateStatus(status: string): boolean {
  const normalized = String(status || '')
    .trim()
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase();

  return normalized === 'passedcv' || normalized === 'interview';
}

const interviewStatusOptions: Array<{ value: InterviewStatus; label: string }> = [
  { value: 'pending_confirmation', label: 'Chờ xác nhận' },
  { value: 'confirmed', label: 'Đã xác nhận' },
  { value: 'reschedule_requested', label: 'Yêu cầu dời lịch' },
  { value: 'completed', label: 'Hoàn thành' },
  { value: 'canceled', label: 'Đã hủy' },
];

const allowedStatusTransitions: Record<InterviewStatus, InterviewStatus[]> = {
  pending_confirmation: [
    'pending_confirmation',
    'confirmed',
    'reschedule_requested',
    'canceled',
  ],
  confirmed: ['confirmed', 'completed', 'reschedule_requested', 'canceled'],
  reschedule_requested: ['reschedule_requested', 'pending_confirmation', 'canceled'],
  completed: ['completed'],
  canceled: ['canceled'],
};

function toDisplayDate(value: string): Date {
  return new Date(value);
}

function toTimeInputValue(value: string): string {
  const date = toDisplayDate(value);
  if (Number.isNaN(date.getTime())) {
    return '09:00';
  }
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function formatTimeRange(startAt: string, endAt: string): string {
  const start = toDisplayDate(startAt);
  const end = toDisplayDate(endAt);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return 'Chưa xác định giờ';
  }
  const timeFmt = new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  return `${timeFmt.format(start)} - ${timeFmt.format(end)}`;
}

function formatDateLabel(date: Date): string {
  return new Intl.DateTimeFormat('vi-VN', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

function getLocalDayStart(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
}

function isSameLocalDay(a: string, b: Date): boolean {
  const dateA = toDisplayDate(a);
  if (Number.isNaN(dateA.getTime())) {
    return false;
  }

  return (
    dateA.getFullYear() === b.getFullYear() &&
    dateA.getMonth() === b.getMonth() &&
    dateA.getDate() === b.getDate()
  );
}

function isSameLocalDate(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

const InterviewsPage = () => {
  const now = new Date();
  const [viewMode, setViewMode] = useState<ViewMode>('calendar');
  const [monthCursor, setMonthCursor] = useState(() => new Date(now.getFullYear(), now.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState<Date>(() => getLocalDayStart(now));
  const [statusFilter, setStatusFilter] = useState<InterviewStatusFilter>('all');

  const [openCreate, setOpenCreate] = useState(false);
  const [createMode, setCreateMode] = useState<CreateMode>('single');

  const [selectedJobId, setSelectedJobId] = useState('');
  const [selectedApplicationId, setSelectedApplicationId] = useState('');
  const [selectedInterviewerIds, setSelectedInterviewerIds] = useState<string[]>([]);
  const [title, setTitle] = useState('Phỏng vấn ứng viên');
  const [interviewDate, setInterviewDate] = useState(toDateInputValue(now));
  const [interviewTime, setInterviewTime] = useState('09:00');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [mode, setMode] = useState<'online' | 'offline'>('online');
  const [location, setLocation] = useState('');
  const [meetingUrl, setMeetingUrl] = useState('');
  const [interviewerName, setInterviewerName] = useState('');
  const [interviewerEmail, setInterviewerEmail] = useState('');
  const [note, setNote] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);

  const [slotStart, setSlotStart] = useState('09:00');
  const [slotEnd, setSlotEnd] = useState('17:00');

  const [openEdit, setOpenEdit] = useState(false);
  const [editingInterviewId, setEditingInterviewId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editInterviewDate, setEditInterviewDate] = useState(toDateInputValue(now));
  const [editInterviewTime, setEditInterviewTime] = useState('09:00');
  const [editDurationMinutes, setEditDurationMinutes] = useState(60);
  const [editMode, setEditMode] = useState<'online' | 'offline'>('online');
  const [editLocation, setEditLocation] = useState('');
  const [editMeetingUrl, setEditMeetingUrl] = useState('');
  const [editInterviewerIds, setEditInterviewerIds] = useState<string[]>([]);
  const [editInterviewerName, setEditInterviewerName] = useState('');
  const [editInterviewerEmail, setEditInterviewerEmail] = useState('');
  const [editNote, setEditNote] = useState('');
  const [editStatus, setEditStatus] = useState<InterviewStatus>('pending_confirmation');
  const [editSourceStatus, setEditSourceStatus] = useState<InterviewStatus>('pending_confirmation');
  const [editError, setEditError] = useState<string | null>(null);

  const year = monthCursor.getFullYear();
  const month = monthCursor.getMonth() + 1;

  const { data: stats } = useInterviewStats();
  const {
    data: monthInterviewsResp,
    isLoading,
    error,
  } = useInterviews({ page: 1, limit: 100, year, month });

  const { data: jobsResp } = useQuery({
    queryKey: ['hr-jobs-for-interviews'],
    queryFn: () => hrJobsApi.getList({ page: 1, limit: 50 }),
  });

  const { data: activeMembersResp } = useActiveMembers();

  const {
    data: candidatesResp,
    isLoading: isCandidatesLoading,
    isError: isCandidatesError,
  } = useQuery({
    queryKey: ['hr-job-candidates-for-interviews', selectedJobId],
    queryFn: () =>
      hrJobsApi.getCandidates(selectedJobId, {
        page: 1,
        limit: 100,
      }),
    enabled: Boolean(selectedJobId),
  });

  const createMutation = useCreateInterviewMutation();
  const generateSlotsMutation = useGenerateSlotsMutation();
  const updateStatusMutation = useUpdateInterviewStatusMutation();
  const updateInterviewMutation = useUpdateInterviewMutation();
  const deleteMutation = useDeleteInterviewMutation();

  const jobs = jobsResp?.jobs ?? [];
  const activeMembers = activeMembersResp ?? [];
  const candidates = candidatesResp?.data?.candidates ?? [];
  const interviewableCandidates = useMemo(
    () => candidates.filter((candidate) => isInterviewableCandidateStatus(candidate.status)),
    [candidates],
  );
  const candidateStatusesLabel = useMemo(() => {
    const uniqueStatuses = Array.from(
      new Set(
        candidates
          .map((candidate) => String(candidate.status || '').trim())
          .filter((status) => status.length > 0),
      ),
    );

    return uniqueStatuses.length > 0 ? uniqueStatuses.join(', ') : 'không xác định';
  }, [candidates]);

  const monthInterviews = monthInterviewsResp?.data ?? [];

  const filteredMonthInterviews = useMemo(
    () =>
      statusFilter === 'all'
        ? monthInterviews
        : monthInterviews.filter((item) => item.status === statusFilter),
    [monthInterviews, statusFilter],
  );

  const selectedDayItems = useMemo(
    () => filteredMonthInterviews.filter((item) => isSameLocalDay(item.startAt, selectedDate)),
    [filteredMonthInterviews, selectedDate],
  );

  const calendarEvents = useMemo<EventInput[]>(
    () =>
      filteredMonthInterviews.map((item) => {
        const colors = eventColorMap[item.status] ?? eventColorMap.pending_confirmation;
        return {
          id: item.id,
          title: item.candidate?.fullName || item.title,
          start: item.startAt,
          end: item.endAt,
          backgroundColor: colors.backgroundColor,
          borderColor: colors.borderColor,
          extendedProps: {
            interviewDate: item.startAt,
            status: item.status,
          },
        };
      }),
    [filteredMonthInterviews],
  );

  const allItemsSorted = useMemo(
    () =>
      [...filteredMonthInterviews].sort((a, b) => {
        const timeA = toDisplayDate(a.startAt).getTime();
        const timeB = toDisplayDate(b.startAt).getTime();
        const safeTimeA = Number.isNaN(timeA) ? 0 : timeA;
        const safeTimeB = Number.isNaN(timeB) ? 0 : timeB;
        return safeTimeA - safeTimeB;
      }),
    [filteredMonthInterviews],
  );

  const interviewById = useMemo(() => {
    const map = new Map<string, InterviewItem>();
    monthInterviews.forEach((item) => map.set(item.id, item));
    return map;
  }, [monthInterviews]);

  const selectedInterviewerLabel = useMemo(() => {
    if (selectedInterviewerIds.length === 0) {
      return 'Chọn người phỏng vấn';
    }

    const labels = activeMembers
      .filter((member) => selectedInterviewerIds.includes(member.accountId))
      .map((member) => member.email || member.accountId);

    return labels.length > 0 ? labels.join(', ') : selectedInterviewerIds.join(', ');
  }, [activeMembers, selectedInterviewerIds]);

  const editInterviewerLabel = useMemo(() => {
    if (editInterviewerIds.length === 0) {
      return 'Chọn người phỏng vấn';
    }

    const labels = activeMembers
      .filter((member) => editInterviewerIds.includes(member.accountId))
      .map((member) => member.email || member.accountId);

    return labels.length > 0 ? labels.join(', ') : editInterviewerIds.join(', ');
  }, [activeMembers, editInterviewerIds]);

  const handleCreate = async () => {
    setCreateError(null);

    if (!title.trim()) {
      setCreateError('Vui lòng nhập tiêu đề lịch phỏng vấn.');
      return;
    }

    const locationDetail = (mode === 'online' ? meetingUrl : location).trim();

    try {
      if (createMode === 'single') {
        if (!selectedApplicationId) {
          setCreateError('Vui lòng chọn ứng viên để tạo lịch phỏng vấn.');
          return;
        }

        if (locationDetail.length < 3) {
          setCreateError('Địa điểm hoặc link phỏng vấn phải có ít nhất 3 ký tự.');
          return;
        }

        if (selectedInterviewerIds.length === 0) {
          setCreateError('Vui lòng chọn ít nhất một người phỏng vấn.');
          return;
        }

        const startAt = toIsoDateTime(interviewDate, interviewTime);
        const endAt = addMinutesToIso(startAt, durationMinutes);

        await createMutation.mutateAsync({
          jobId: selectedJobId || undefined,
          applicationId: selectedApplicationId,
          title: title.trim(),
          startAt,
          endAt,
          durationMinutes,
          locationType: mode,
          locationDetail,
          interviewerIds: selectedInterviewerIds,
          location: mode === 'offline' ? locationDetail : undefined,
          meetingUrl: mode === 'online' ? locationDetail : undefined,
          interviewerName: interviewerName || undefined,
          interviewerEmail: interviewerEmail || undefined,
          note: note || undefined,
        });
      } else {
        if (locationDetail && locationDetail.length < 3) {
          setCreateError('Địa điểm hoặc link phỏng vấn phải có ít nhất 3 ký tự.');
          return;
        }

        const slotStartUtc = toUtcDateAndTime(interviewDate, slotStart);
        const slotEndUtc = toUtcDateAndTime(interviewDate, slotEnd);

        if (slotStartUtc.date !== slotEndUtc.date) {
          setCreateError('Khung giờ slot hiện tại vượt qua mốc ngày UTC, vui lòng chọn khung giờ khác.');
          return;
        }

        await generateSlotsMutation.mutateAsync({
          date: slotStartUtc.date,
          startTime: slotStartUtc.time,
          endTime: slotEndUtc.time,
          durationMinutes,
          title,
          mode,
          location: locationDetail || undefined,
          interviewerName: interviewerName || undefined,
          interviewerEmail: interviewerEmail || undefined,
          interviewerIds: selectedInterviewerIds,
        });
      }

      setOpenCreate(false);
    } catch {
      // mutation error already handled globally; keep dialog open for quick retry
    }
  };

  const handleCalendarDatesSet = (arg: DatesSetArg) => {
    const focusedDate = arg.view.calendar.getDate();
    const monthStart = new Date(focusedDate.getFullYear(), focusedDate.getMonth(), 1);

    setMonthCursor((prev) => {
      if (
        prev.getFullYear() === monthStart.getFullYear() &&
        prev.getMonth() === monthStart.getMonth()
      ) {
        return prev;
      }
      return monthStart;
    });
  };

  const handleOpenCreate = () => {
    setCreateError(null);
    if (selectedInterviewerIds.length === 0 && activeMembers.length > 0) {
      setSelectedInterviewerIds([activeMembers[0].accountId]);
    }
    setOpenCreate(true);
  };

  const handleOpenEdit = (item: InterviewItem) => {
    setEditingInterviewId(item.id);
    setEditTitle(item.title);
    setEditInterviewDate(toDateInputValue(new Date(item.startAt)));
    setEditInterviewTime(toTimeInputValue(item.startAt));
    setEditDurationMinutes(item.durationMinutes);
    const locationType = item.locationType ?? item.mode;
    setEditMode(locationType);
    setEditLocation(locationType === 'offline' ? item.locationDetail || item.location || '' : '');
    setEditMeetingUrl(locationType === 'online' ? item.locationDetail || item.meetingUrl || '' : '');
    setEditInterviewerIds(item.interviewerIds ?? []);
    setEditInterviewerName(item.interviewerName || '');
    setEditInterviewerEmail(item.interviewerEmail || '');
    setEditNote(item.note || '');
    setEditStatus(item.status);
    setEditSourceStatus(item.status);
    setEditError(null);
    setOpenEdit(true);
  };

  const handleSaveEdit = async () => {
    setEditError(null);
    if (!editingInterviewId || !editTitle.trim()) {
      setEditError('Vui lòng nhập tiêu đề hợp lệ.');
      return;
    }

    const startAt = toIsoDateTime(editInterviewDate, editInterviewTime);
    const endAt = addMinutesToIso(startAt, editDurationMinutes);
    const locationDetail = (editMode === 'online' ? editMeetingUrl : editLocation).trim();
    const isTerminal = editStatus === 'completed' || editStatus === 'canceled';

    if (!isTerminal && locationDetail.length < 3) {
      setEditError('Địa điểm hoặc link phỏng vấn phải có ít nhất 3 ký tự.');
      return;
    }

    if (!isTerminal && editInterviewerIds.length === 0) {
      setEditError('Vui lòng chọn ít nhất một người phỏng vấn.');
      return;
    }

    const cancelReason = editStatus === 'canceled' ? editNote.trim() : '';
    if (editStatus === 'canceled' && cancelReason.length < 3) {
      setEditError('Khi hủy lịch, vui lòng nhập lý do hủy tối thiểu 3 ký tự trong phần ghi chú.');
      return;
    }

    try {
      await updateInterviewMutation.mutateAsync({
        id: editingInterviewId,
        payload: {
          title: editTitle.trim(),
          startAt,
          endAt,
          durationMinutes: editDurationMinutes,
          locationType: editMode,
          locationDetail: locationDetail || undefined,
          interviewerIds: editInterviewerIds.length > 0 ? editInterviewerIds : undefined,
          status: editStatus,
          location: editMode === 'offline' ? locationDetail || undefined : undefined,
          meetingUrl: editMode === 'online' ? locationDetail || undefined : undefined,
          interviewerName: editInterviewerName || undefined,
          interviewerEmail: editInterviewerEmail || undefined,
          note: editNote || undefined,
          cancelReason: cancelReason || undefined,
        },
      });

      setOpenEdit(false);
      setEditingInterviewId(null);
    } catch {
      // mutation error already handled globally; keep dialog open for quick retry
    }
  };

  const renderInterviewCard = (item: InterviewItem) => {
    const statusLabel = statusLabelMap[item.status] ?? item.status;
    const locationType = item.locationType ?? item.mode;
    const locationDetail = item.locationDetail || item.meetingUrl || item.location;

    return (
      <Card key={item.id} variant="outlined" sx={{ borderRadius: 3 }}>
        <CardContent>
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.5}>
            <Stack direction="row" spacing={1} alignItems="center">
              <CalendarToday sx={{ fontSize: 18, color: 'text.secondary' }} />
              <Typography fontWeight={600}>{formatTimeRange(item.startAt, item.endAt)}</Typography>
              <Chip label={statusLabel} size="small" color={statusColorMap[item.status]} />
            </Stack>
            <Stack direction="row" spacing={1}>
              <IconButton size="small" color="primary" onClick={() => handleOpenEdit(item)}>
                <EditOutlined fontSize="small" />
              </IconButton>
              {item.status === 'confirmed' && (
                <IconButton
                  size="small"
                  color="success"
                  onClick={() => updateStatusMutation.mutate({ id: item.id, status: 'completed' })}
                >
                  <CheckCircleOutline fontSize="small" />
                </IconButton>
              )}
              <IconButton
                size="small"
                color="error"
                onClick={() => deleteMutation.mutate(item.id)}
              >
                <DeleteOutline fontSize="small" />
              </IconButton>
            </Stack>
          </Stack>

          <Typography variant="h6" mb={1}>
            {item.title}
          </Typography>

          <Stack spacing={0.8}>
            {item.candidate ? (
              <Stack direction="row" spacing={1} alignItems="center">
                <PersonOutline sx={{ fontSize: 18, color: 'text.secondary' }} />
                <Typography color="primary.main" fontWeight={600}>
                  {item.candidate.fullName || item.candidate.email || 'Ứng viên'}
                </Typography>
              </Stack>
            ) : (
              <Chip label="Slot trống" size="small" variant="outlined" color="success" sx={{ width: 'fit-content' }} />
            )}

            {locationType === 'online' ? (
              <Stack direction="row" spacing={1} alignItems="center">
                <VideoCall sx={{ fontSize: 18, color: 'text.secondary' }} />
                <Typography variant="body2" color="text.secondary">
                  {locationDetail || 'Online meeting'}
                </Typography>
              </Stack>
            ) : (
              <Stack direction="row" spacing={1} alignItems="center">
                <Place sx={{ fontSize: 18, color: 'text.secondary' }} />
                <Typography variant="body2" color="text.secondary">
                  {locationDetail || 'Chưa cập nhật địa điểm'}
                </Typography>
              </Stack>
            )}

            {item.note && (
              <Alert severity="warning" sx={{ mt: 1 }}>
                {item.note}
              </Alert>
            )}
          </Stack>
        </CardContent>
      </Card>
    );
  };

  return (
    <Stack spacing={3}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Box>
          <Typography variant="h3">Lịch Phỏng vấn</Typography>
          <Typography color="text.secondary">Quản lý lịch phỏng vấn tự động và hiệu quả</Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Tabs value={viewMode} onChange={(_, value) => setViewMode(value)}>
            <Tab value="calendar" label="Lịch" />
            <Tab value="list" label="Danh sách" />
          </Tabs>
          <Button variant="contained" onClick={handleOpenCreate}>
            + Tạo lịch
          </Button>
        </Stack>
      </Stack>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 3 }}>
          <Card variant="outlined">
            <CardContent>
              <Typography color="text.secondary">Slot trống</Typography>
              <Typography variant="h3">{stats?.openSlots ?? 0}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <Card variant="outlined">
            <CardContent>
              <Typography color="text.secondary">Đã đặt lịch</Typography>
              <Typography variant="h3">{stats?.booked ?? 0}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <Card variant="outlined">
            <CardContent>
              <Typography color="text.secondary">Hoàn thành</Typography>
              <Typography variant="h3">{stats?.completed ?? 0}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <Card variant="outlined">
            <CardContent>
              <Typography color="text.secondary">Sắp diễn ra</Typography>
              <Typography variant="h3">{stats?.upcoming ?? 0}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {error && <Alert severity="error">Không thể tải lịch phỏng vấn.</Alert>}

      {viewMode === 'calendar' ? (
        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <CardContent>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1.5}
              justifyContent="space-between"
              alignItems={{ xs: 'stretch', sm: 'center' }}
              mb={2}
            >
              <Typography variant="subtitle1" fontWeight={600}>
                Bộ lọc lịch
              </Typography>
              <FormControl size="small" sx={{ minWidth: 220 }}>
                <InputLabel>Trạng thái</InputLabel>
                <Select
                  value={statusFilter}
                  label="Trạng thái"
                  onChange={(e) => setStatusFilter(e.target.value as InterviewStatusFilter)}
                >
                  <MenuItem value="all">Tất cả</MenuItem>
                  <MenuItem value="pending_confirmation">Chờ xác nhận</MenuItem>
                  <MenuItem value="confirmed">Đã xác nhận</MenuItem>
                  <MenuItem value="reschedule_requested">Yêu cầu dời lịch</MenuItem>
                  <MenuItem value="completed">Hoàn thành</MenuItem>
                  <MenuItem value="canceled">Đã hủy</MenuItem>
                </Select>
              </FormControl>
            </Stack>

            <Box
              sx={{
                '& .fc': {
                  fontFamily: 'Poppins, Inter, sans-serif',
                },
                '& .fc .fc-scrollgrid': {
                  borderRadius: 2,
                  overflow: 'hidden',
                  borderColor: 'divider',
                },
                '& .fc-theme-standard td, & .fc-theme-standard th': {
                  borderColor: 'divider',
                },
                '& .fc .fc-toolbar.fc-header-toolbar': {
                  mb: 2,
                  gap: 1,
                  flexWrap: 'wrap',
                },
                '& .fc .fc-toolbar-title': {
                  fontSize: { xs: '1rem', sm: '1.2rem' },
                  fontWeight: 700,
                  color: 'text.primary',
                },
                '& .fc .fc-button': {
                  borderRadius: 2,
                  textTransform: 'none',
                  px: 1.25,
                },
                '& .fc .fc-button-primary': {
                  backgroundColor: 'background.paper',
                  borderColor: 'divider',
                  color: 'text.primary',
                  boxShadow: 'none',
                },
                '& .fc .fc-button-primary:hover': {
                  backgroundColor: 'action.hover',
                  borderColor: 'divider',
                },
                '& .fc .fc-button-primary:not(:disabled).fc-button-active, & .fc .fc-button-primary:not(:disabled):active': {
                  backgroundColor: 'primary.main',
                  borderColor: 'primary.main',
                  color: 'primary.contrastText',
                },
                '& .fc .fc-col-header-cell-cushion': {
                  py: 1,
                  fontWeight: 700,
                  color: 'text.secondary',
                  textDecoration: 'none',
                },
                '& .fc .fc-daygrid-day-frame': {
                  minHeight: { xs: 82, sm: 96 },
                },
                '& .fc .fc-daygrid-day-number': {
                  fontWeight: 600,
                  color: 'text.primary',
                  textDecoration: 'none',
                },
                '& .fc .fc-daygrid-day.fc-day-today': {
                  backgroundColor: 'rgba(59, 130, 246, 0.08)',
                },
                '& .fc .fc-daygrid-day.fc-day-selected': {
                  backgroundColor: 'rgba(148, 163, 184, 0.16)',
                },
                '& .fc .fc-daygrid-day.fc-day-selected .fc-daygrid-day-number': {
                  color: 'primary.main',
                  fontWeight: 700,
                },
                '& .fc .fc-daygrid-event': {
                  borderRadius: 1,
                  px: 0.5,
                  border: 'none',
                  fontWeight: 600,
                  boxShadow: '0 1px 0 rgba(15, 23, 42, 0.08)',
                },
                '& .fc .fc-daygrid-event.fc-event-status-pending_confirmation': {
                  backgroundColor: '#fef3c7',
                  color: '#92400e',
                },
                '& .fc .fc-daygrid-event.fc-event-status-confirmed': {
                  backgroundColor: '#dbeafe',
                  color: '#1e3a8a',
                },
                '& .fc .fc-daygrid-event.fc-event-status-reschedule_requested': {
                  backgroundColor: '#ede9fe',
                  color: '#5b21b6',
                },
                '& .fc .fc-daygrid-event.fc-event-status-completed': {
                  backgroundColor: '#d1fae5',
                  color: '#065f46',
                },
                '& .fc .fc-daygrid-event.fc-event-status-canceled': {
                  backgroundColor: '#fee2e2',
                  color: '#991b1b',
                },
              }}
            >
              <FullCalendar
                plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                locale={viLocale}
                timeZone="local"
                initialView="dayGridMonth"
                initialDate={monthCursor.toISOString()}
                firstDay={1}
                height="auto"
                dayMaxEvents={2}
                nowIndicator
                events={calendarEvents}
                eventClassNames={(arg) => {
                  const status = arg.event.extendedProps.status as string | undefined;
                  return status ? [`fc-event-status-${status}`] : [];
                }}
                eventTimeFormat={{
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: false,
                }}
                headerToolbar={{
                  left: 'prev,next today',
                  center: 'title',
                  right: 'dayGridMonth,timeGridWeek,timeGridDay',
                }}
                buttonText={{
                  today: 'Hôm nay',
                  month: 'Tháng',
                  week: 'Tuần',
                  day: 'Ngày',
                }}
                dayCellClassNames={(arg) => {
                  const date = getLocalDayStart(arg.date);
                  return isSameLocalDate(date, selectedDate) ? ['fc-day-selected'] : [];
                }}
                dateClick={(arg) => setSelectedDate(getLocalDayStart(arg.date))}
                eventClick={(arg) => {
                  if (arg.event.start) {
                    setSelectedDate(getLocalDayStart(arg.event.start));
                  }

                  const targetId = arg.event.id;
                  if (!targetId) return;

                  const targetInterview = interviewById.get(targetId);
                  if (!targetInterview) return;

                  handleOpenEdit(targetInterview);
                }}
                datesSet={handleCalendarDatesSet}
              />
            </Box>
          </CardContent>
        </Card>
      ) : null}

      <Stack spacing={2}>
        <Typography variant="h5">
          {viewMode === 'calendar' ? `Lịch ngày ${formatDateLabel(selectedDate)}` : 'Tất cả lịch trong tháng'}
        </Typography>

        {isLoading ? (
          <Typography color="text.secondary">Đang tải dữ liệu...</Typography>
        ) : (viewMode === 'calendar' ? selectedDayItems : allItemsSorted).length === 0 ? (
          <Alert severity="info">Chưa có lịch phỏng vấn.</Alert>
        ) : (
          <Grid container spacing={2}>
            {(viewMode === 'calendar' ? selectedDayItems : allItemsSorted).map((item) => (
              <Grid key={item.id} size={{ xs: 12, md: 6 }}>
                {renderInterviewCard(item)}
              </Grid>
            ))}
          </Grid>
        )}
      </Stack>

      <Dialog open={openCreate} onClose={() => setOpenCreate(false)} maxWidth="md" fullWidth>
        <DialogTitle>Tạo lịch phỏng vấn mới</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            {createError && <Alert severity="error">{createError}</Alert>}

            {createMode === 'single' && activeMembers.length === 0 && (
              <Alert severity="warning">
                Không có thành viên active trong công ty. Bạn cần thêm thành viên trước khi tạo lịch.
              </Alert>
            )}

            <Tabs value={createMode} onChange={(_, value) => setCreateMode(value)}>
              <Tab value="single" label="Một lịch" />
              <Tab value="slots" label="Tạo nhiều slot" />
            </Tabs>

            <TextField label="Tiêu đề" value={title} onChange={(e) => setTitle(e.target.value)} fullWidth />

            {createMode === 'single' && (
              <>
                <FormControl fullWidth>
                  <InputLabel>Vị trí tuyển dụng</InputLabel>
                  <Select
                    value={selectedJobId}
                    label="Vị trí tuyển dụng"
                    onChange={(e) => {
                      setSelectedJobId(e.target.value);
                      setSelectedApplicationId('');
                    }}
                  >
                    <MenuItem value="">Không chọn</MenuItem>
                    {jobs.map((job) => (
                      <MenuItem key={job.id} value={job.id}>
                        {job.title}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <FormControl fullWidth disabled={!selectedJobId || isCandidatesLoading || isCandidatesError}>
                  <InputLabel>Ứng viên</InputLabel>
                  <Select
                    value={selectedApplicationId}
                    label="Ứng viên"
                    onChange={(e) => setSelectedApplicationId(e.target.value)}
                  >
                    {interviewableCandidates.map((item) => (
                      <MenuItem key={item.applicationId} value={item.applicationId}>
                        {item.candidate.fullName || item.candidate.email || 'Ứng viên'}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                {selectedJobId && isCandidatesLoading && (
                  <Alert severity="info">Đang tải danh sách ứng viên...</Alert>
                )}

                {selectedJobId && isCandidatesError && (
                  <Alert severity="error">
                    Không tải được danh sách ứng viên cho vị trí này. Vui lòng kiểm tra lại API candidates.
                  </Alert>
                )}

                {selectedJobId && !isCandidatesLoading && !isCandidatesError && interviewableCandidates.length === 0 && (
                  <Alert severity="info">
                    Không có ứng viên hợp lệ để tạo lịch. Trạng thái hiện có: {candidateStatusesLabel}. Hệ thống chỉ cho chọn passedcv/interview.
                  </Alert>
                )}

                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      type="date"
                      label="Ngày phỏng vấn"
                      value={interviewDate}
                      onChange={(e) => setInterviewDate(e.target.value)}
                      fullWidth
                      slotProps={{ inputLabel: { shrink: true } }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      type="time"
                      label="Giờ bắt đầu"
                      value={interviewTime}
                      onChange={(e) => setInterviewTime(e.target.value)}
                      fullWidth
                      slotProps={{ inputLabel: { shrink: true } }}
                    />
                  </Grid>
                </Grid>
              </>
            )}

            {createMode === 'slots' && (
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    type="date"
                    label="Ngày"
                    value={interviewDate}
                    onChange={(e) => setInterviewDate(e.target.value)}
                    fullWidth
                    slotProps={{ inputLabel: { shrink: true } }}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    type="time"
                    label="Từ"
                    value={slotStart}
                    onChange={(e) => setSlotStart(e.target.value)}
                    fullWidth
                    slotProps={{ inputLabel: { shrink: true } }}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    type="time"
                    label="Đến"
                    value={slotEnd}
                    onChange={(e) => setSlotEnd(e.target.value)}
                    fullWidth
                    slotProps={{ inputLabel: { shrink: true } }}
                  />
                </Grid>
              </Grid>
            )}

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  type="number"
                  label="Thời lượng (phút)"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <FormControl fullWidth>
                  <InputLabel>Hình thức</InputLabel>
                  <Select value={mode} label="Hình thức" onChange={(e) => setMode(e.target.value as 'online' | 'offline')}>
                    <MenuItem value="online">Trực tuyến</MenuItem>
                    <MenuItem value="offline">Trực tiếp</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  label="Địa điểm / Link"
                  value={mode === 'online' ? meetingUrl : location}
                  onChange={(e) => (mode === 'online' ? setMeetingUrl(e.target.value) : setLocation(e.target.value))}
                  fullWidth
                />
              </Grid>
            </Grid>

            <Grid container spacing={2}>
              <Grid size={{ xs: 12 }}>
                <FormControl fullWidth>
                  <InputLabel>Danh sách người phỏng vấn</InputLabel>
                  <Select
                    multiple
                    value={selectedInterviewerIds}
                    label="Danh sách người phỏng vấn"
                    onChange={(e) => {
                      const value = e.target.value;
                      setSelectedInterviewerIds(typeof value === 'string' ? value.split(',') : value);
                    }}
                    renderValue={() => selectedInterviewerLabel}
                  >
                    {activeMembers.map((member) => (
                      <MenuItem key={member.accountId} value={member.accountId}>
                        <Checkbox checked={selectedInterviewerIds.includes(member.accountId)} />
                        <ListItemText primary={member.email || member.accountId} secondary={member.role} />
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Người phỏng vấn"
                  value={interviewerName}
                  onChange={(e) => setInterviewerName(e.target.value)}
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Email người phỏng vấn"
                  value={interviewerEmail}
                  onChange={(e) => setInterviewerEmail(e.target.value)}
                  fullWidth
                />
              </Grid>
            </Grid>

            <TextField
              label="Ghi chú"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              fullWidth
              multiline
              minRows={2}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenCreate(false)}>Hủy</Button>
          <Button
            variant="contained"
            onClick={handleCreate}
            disabled={
              createMutation.isPending ||
              generateSlotsMutation.isPending ||
              (createMode === 'single' && activeMembers.length === 0)
            }
          >
            Tạo lịch
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openEdit} onClose={() => setOpenEdit(false)} maxWidth="md" fullWidth>
        <DialogTitle>Chỉnh sửa lịch phỏng vấn</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            {editError && <Alert severity="error">{editError}</Alert>}

            <TextField label="Tiêu đề" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} fullWidth />

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  type="date"
                  label="Ngày phỏng vấn"
                  value={editInterviewDate}
                  onChange={(e) => setEditInterviewDate(e.target.value)}
                  fullWidth
                  slotProps={{ inputLabel: { shrink: true } }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  type="time"
                  label="Giờ bắt đầu"
                  value={editInterviewTime}
                  onChange={(e) => setEditInterviewTime(e.target.value)}
                  fullWidth
                  slotProps={{ inputLabel: { shrink: true } }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  type="number"
                  label="Thời lượng (phút)"
                  value={editDurationMinutes}
                  onChange={(e) => setEditDurationMinutes(Number(e.target.value))}
                  fullWidth
                />
              </Grid>
            </Grid>

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 4 }}>
                <FormControl fullWidth>
                  <InputLabel>Hình thức</InputLabel>
                  <Select
                    value={editMode}
                    label="Hình thức"
                    onChange={(e) => setEditMode(e.target.value as 'online' | 'offline')}
                  >
                    <MenuItem value="online">Trực tuyến</MenuItem>
                    <MenuItem value="offline">Trực tiếp</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  label="Địa điểm"
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                  fullWidth
                  disabled={editMode !== 'offline'}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  label="Link meeting"
                  value={editMeetingUrl}
                  onChange={(e) => setEditMeetingUrl(e.target.value)}
                  fullWidth
                  disabled={editMode !== 'online'}
                />
              </Grid>
            </Grid>

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 4 }}>
                <FormControl fullWidth>
                  <InputLabel>Trạng thái</InputLabel>
                  <Select
                    value={editStatus}
                    label="Trạng thái"
                    onChange={(e) => setEditStatus(e.target.value as InterviewStatus)}
                  >
                    {interviewStatusOptions
                      .filter((option) => (allowedStatusTransitions[editSourceStatus] ?? []).includes(option.value))
                      .map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid size={{ xs: 12, sm: 8 }}>
                <FormControl fullWidth>
                  <InputLabel>Danh sách người phỏng vấn</InputLabel>
                  <Select
                    multiple
                    value={editInterviewerIds}
                    label="Danh sách người phỏng vấn"
                    onChange={(e) => {
                      const value = e.target.value;
                      setEditInterviewerIds(typeof value === 'string' ? value.split(',') : value);
                    }}
                    renderValue={() => editInterviewerLabel}
                  >
                    {activeMembers.map((member) => (
                      <MenuItem key={member.accountId} value={member.accountId}>
                        <Checkbox checked={editInterviewerIds.includes(member.accountId)} />
                        <ListItemText primary={member.email || member.accountId} secondary={member.role} />
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Người phỏng vấn"
                  value={editInterviewerName}
                  onChange={(e) => setEditInterviewerName(e.target.value)}
                  fullWidth
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  label="Email người phỏng vấn"
                  value={editInterviewerEmail}
                  onChange={(e) => setEditInterviewerEmail(e.target.value)}
                  fullWidth
                />
              </Grid>
            </Grid>

            <TextField
              label="Ghi chú (dùng làm lý do hủy nếu chọn trạng thái Đã hủy)"
              value={editNote}
              onChange={(e) => setEditNote(e.target.value)}
              fullWidth
              multiline
              minRows={2}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEdit(false)}>Hủy</Button>
          <Button variant="contained" onClick={handleSaveEdit} disabled={updateInterviewMutation.isPending}>
            Lưu thay đổi
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};

export default InterviewsPage;
