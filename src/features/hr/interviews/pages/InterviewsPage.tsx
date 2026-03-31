import { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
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
import {
  useCreateInterviewMutation,
  useDeleteInterviewMutation,
  useGenerateSlotsMutation,
  useInterviews,
  useInterviewStats,
  useUpdateInterviewMutation,
  useUpdateInterviewStatusMutation,
} from '../hooks/useInterviews';
import type { InterviewItem } from '../model/types';

type ViewMode = 'calendar' | 'list';
type CreateMode = 'single' | 'slots';
type InterviewStatusFilter = 'all' | 'scheduled' | 'completed' | 'canceled';

const statusColorMap: Record<string, 'default' | 'warning' | 'success' | 'error'> = {
  scheduled: 'warning',
  completed: 'success',
  canceled: 'error',
};

const statusLabelMap: Record<string, string> = {
  scheduled: 'Đã đặt',
  completed: 'Hoàn thành',
  canceled: 'Đã hủy',
};

const eventColorMap: Record<'scheduled' | 'completed' | 'canceled', { backgroundColor: string; borderColor: string }> = {
  scheduled: {
    backgroundColor: '#f59e0b',
    borderColor: '#d97706',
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
  return new Date(`${date}T${time}:00.000Z`).toISOString();
}

function normalizeApiDateForDisplay(value: string): string {
  return typeof value === 'string' ? value.replace(/Z$/i, '') : value;
}

function toDisplayDate(value: string): Date {
  return new Date(normalizeApiDateForDisplay(value));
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
  const [editInterviewerName, setEditInterviewerName] = useState('');
  const [editInterviewerEmail, setEditInterviewerEmail] = useState('');
  const [editNote, setEditNote] = useState('');
  const [editStatus, setEditStatus] = useState<'scheduled' | 'completed' | 'canceled'>('scheduled');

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

  const { data: candidatesResp } = useQuery({
    queryKey: ['hr-job-candidates-for-interviews', selectedJobId],
    queryFn: () =>
      hrJobsApi.getCandidates(selectedJobId, {
        page: 1,
        limit: 100,
        status: 'all',
      }),
    enabled: Boolean(selectedJobId),
  });

  const createMutation = useCreateInterviewMutation();
  const generateSlotsMutation = useGenerateSlotsMutation();
  const updateStatusMutation = useUpdateInterviewStatusMutation();
  const updateInterviewMutation = useUpdateInterviewMutation();
  const deleteMutation = useDeleteInterviewMutation();

  const jobs = jobsResp?.jobs ?? [];
  const candidates = candidatesResp?.data?.candidates ?? [];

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
        const colors = eventColorMap[item.status] ?? eventColorMap.scheduled;
        return {
          id: item.id,
          title: item.candidate?.fullName || item.title,
          start: normalizeApiDateForDisplay(item.startAt),
          end: normalizeApiDateForDisplay(item.endAt),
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

  const handleCreate = async () => {
    if (!title.trim()) return;

    if (createMode === 'single') {
      await createMutation.mutateAsync({
        jobId: selectedJobId || undefined,
        applicationId: selectedApplicationId || undefined,
        title,
        startAt: toIsoDateTime(interviewDate, interviewTime),
        durationMinutes,
        mode,
        location: location || undefined,
        meetingUrl: meetingUrl || undefined,
        interviewerName: interviewerName || undefined,
        interviewerEmail: interviewerEmail || undefined,
        note: note || undefined,
      });
    } else {
      await generateSlotsMutation.mutateAsync({
        date: `${interviewDate}T00:00:00.000Z`,
        startTime: slotStart,
        endTime: slotEnd,
        durationMinutes,
        title,
        mode,
        location: location || undefined,
        interviewerName: interviewerName || undefined,
        interviewerEmail: interviewerEmail || undefined,
      });
    }

    setOpenCreate(false);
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

  const handleOpenEdit = (item: InterviewItem) => {
    setEditingInterviewId(item.id);
    setEditTitle(item.title);
    setEditInterviewDate(toDateInputValue(new Date(item.startAt)));
    setEditInterviewTime(toTimeInputValue(item.startAt));
    setEditDurationMinutes(item.durationMinutes);
    setEditMode(item.mode);
    setEditLocation(item.location || '');
    setEditMeetingUrl(item.meetingUrl || '');
    setEditInterviewerName(item.interviewerName || '');
    setEditInterviewerEmail(item.interviewerEmail || '');
    setEditNote(item.note || '');
    setEditStatus(item.status);
    setOpenEdit(true);
  };

  const handleSaveEdit = async () => {
    if (!editingInterviewId || !editTitle.trim()) return;

    await updateInterviewMutation.mutateAsync({
      id: editingInterviewId,
      payload: {
        title: editTitle,
        startAt: toIsoDateTime(editInterviewDate, editInterviewTime),
        durationMinutes: editDurationMinutes,
        mode: editMode,
        status: editStatus,
        location: editMode === 'offline' ? editLocation || undefined : undefined,
        meetingUrl: editMode === 'online' ? editMeetingUrl || undefined : undefined,
        interviewerName: editInterviewerName || undefined,
        interviewerEmail: editInterviewerEmail || undefined,
        note: editNote || undefined,
      },
    });

    setOpenEdit(false);
    setEditingInterviewId(null);
  };

  const renderInterviewCard = (item: InterviewItem) => {
    const statusLabel = statusLabelMap[item.status] ?? item.status;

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
              {item.status === 'scheduled' && (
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

            {item.mode === 'online' ? (
              <Stack direction="row" spacing={1} alignItems="center">
                <VideoCall sx={{ fontSize: 18, color: 'text.secondary' }} />
                <Typography variant="body2" color="text.secondary">
                  {item.meetingUrl || 'Online meeting'}
                </Typography>
              </Stack>
            ) : (
              <Stack direction="row" spacing={1} alignItems="center">
                <Place sx={{ fontSize: 18, color: 'text.secondary' }} />
                <Typography variant="body2" color="text.secondary">
                  {item.location || 'Chưa cập nhật địa điểm'}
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
          <Button variant="contained" onClick={() => setOpenCreate(true)}>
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
                  <MenuItem value="scheduled">Đã đặt</MenuItem>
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
                '& .fc .fc-daygrid-event.fc-event-status-scheduled': {
                  backgroundColor: '#fef3c7',
                  color: '#92400e',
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

                <FormControl fullWidth disabled={!selectedJobId}>
                  <InputLabel>Ứng viên</InputLabel>
                  <Select
                    value={selectedApplicationId}
                    label="Ứng viên"
                    onChange={(e) => setSelectedApplicationId(e.target.value)}
                  >
                    <MenuItem value="">Slot trống</MenuItem>
                    {candidates.map((item) => (
                      <MenuItem key={item.applicationId} value={item.applicationId}>
                        {item.candidate.fullName || item.candidate.email || 'Ứng viên'}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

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
            disabled={createMutation.isPending || generateSlotsMutation.isPending}
          >
            Tạo lịch
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openEdit} onClose={() => setOpenEdit(false)} maxWidth="md" fullWidth>
        <DialogTitle>Chỉnh sửa lịch phỏng vấn</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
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
                    onChange={(e) => setEditStatus(e.target.value as 'scheduled' | 'completed' | 'canceled')}
                  >
                    <MenuItem value="scheduled">Đã đặt</MenuItem>
                    <MenuItem value="completed">Hoàn thành</MenuItem>
                    <MenuItem value="canceled">Đã hủy</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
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
              label="Ghi chú"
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
