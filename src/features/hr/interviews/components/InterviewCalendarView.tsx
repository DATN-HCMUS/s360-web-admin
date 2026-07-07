import { useTranslation } from 'react-i18next';
import { Box, FormControl, InputLabel, MenuItem, Select, Stack, Typography } from '@mui/material';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import viLocale from '@fullcalendar/core/locales/vi';
import type { DatesSetArg, EventInput } from '@fullcalendar/core';
import type { InterviewItem, InterviewStatus } from '../model/types';
import { getLocalDayStart, isSameLocalDate } from '../model/interviewHelpers';
import SectionCard from 'shared/ui/components/SectionCard';

type InterviewStatusFilter = 'all' | InterviewStatus;

interface InterviewCalendarViewProps {
  statusFilter: InterviewStatusFilter;
  setStatusFilter: (v: InterviewStatusFilter) => void;
  calendarEvents: EventInput[];
  monthCursor: Date;
  selectedDate: Date;
  setSelectedDate: (d: Date) => void;
  interviewById: Map<string, InterviewItem>;
  handleOpenEdit: (item: InterviewItem) => void;
  onDatesSet: (arg: DatesSetArg) => void;
}

export default function InterviewCalendarView({
  statusFilter,
  setStatusFilter,
  calendarEvents,
  monthCursor,
  selectedDate,
  setSelectedDate,
  interviewById,
  handleOpenEdit,
  onDatesSet
}: InterviewCalendarViewProps) {
  const { t, i18n } = useTranslation();
  return (
    <SectionCard contentSx={{ p: { xs: 2, md: 2.5 } }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        justifyContent="space-between"
        alignItems={{ xs: 'stretch', sm: 'center' }}
        mb={2}
      >
        <Typography variant="subtitle1" fontWeight={600}>
          {t('hr.interviews.calendar.filterLabel', 'Bộ lọc lịch')}
        </Typography>
        <FormControl size="small" sx={{ minWidth: 220 }}>
          <InputLabel>{t('hr.interviews.calendar.statusFilter', 'Trạng thái')}</InputLabel>
          <Select
            value={statusFilter}
            label={t('hr.interviews.calendar.statusFilter', 'Trạng thái')}
            onChange={(e) => setStatusFilter(e.target.value as InterviewStatusFilter)}
          >
            <MenuItem value="all">{t('hr.interviews.calendar.statusAll', 'Tất cả')}</MenuItem>
            <MenuItem value="pending_confirmation">{t('hr.interviews.calendar.statusPending', 'Chờ xác nhận')}</MenuItem>
            <MenuItem value="confirmed">{t('hr.interviews.calendar.statusConfirmed', 'Đã xác nhận')}</MenuItem>
            <MenuItem value="reschedule_requested">{t('hr.interviews.calendar.statusReschedule', 'Yêu cầu dời lịch')}</MenuItem>
            <MenuItem value="completed">{t('hr.interviews.calendar.statusCompleted', 'Hoàn thành')}</MenuItem>
            <MenuItem value="canceled">{t('hr.interviews.calendar.statusCanceled', 'Đã hủy')}</MenuItem>
          </Select>
        </FormControl>
      </Stack>

      <Box
        sx={{
          '& .fc': { fontFamily: 'Poppins, Inter, sans-serif' },
          '& .fc .fc-scrollgrid': { borderRadius: 2, overflow: 'hidden', borderColor: 'divider' },
          '& .fc-theme-standard td, & .fc-theme-standard th': { borderColor: 'divider' },
          '& .fc .fc-toolbar.fc-header-toolbar': { mb: 2, gap: 1, flexWrap: 'wrap' },
          '& .fc .fc-toolbar-title': { fontSize: { xs: '1rem', sm: '1.2rem' }, fontWeight: 700, color: 'text.primary' },
          '& .fc .fc-button': { borderRadius: 2, textTransform: 'none', px: 1.25 },
          '& .fc .fc-button-primary': {
            backgroundColor: 'background.paper',
            borderColor: 'divider',
            color: 'text.primary',
            boxShadow: 'none'
          },
          '& .fc .fc-button-primary:hover': { backgroundColor: 'action.hover', borderColor: 'divider' },
          '& .fc .fc-button-primary:not(:disabled).fc-button-active, & .fc .fc-button-primary:not(:disabled):active': {
            backgroundColor: 'primary.main',
            borderColor: 'primary.main',
            color: 'primary.contrastText'
          },
          '& .fc .fc-col-header-cell-cushion': { py: 1, fontWeight: 700, color: 'text.secondary', textDecoration: 'none' },
          '& .fc .fc-daygrid-day-frame': { minHeight: { xs: 82, sm: 96 } },
          '& .fc .fc-daygrid-day-number': { fontWeight: 600, color: 'text.primary', textDecoration: 'none' },
          '& .fc .fc-daygrid-day.fc-day-today': { backgroundColor: 'rgba(59, 130, 246, 0.08)' },
          '& .fc .fc-daygrid-day.fc-day-selected': { backgroundColor: 'rgba(148, 163, 184, 0.16)' },
          '& .fc .fc-daygrid-day.fc-day-selected .fc-daygrid-day-number': { color: 'primary.main', fontWeight: 700 },
          '& .fc .fc-daygrid-event': {
            borderRadius: 1,
            px: 0.5,
            border: 'none',
            fontWeight: 600,
            boxShadow: '0 1px 0 rgba(15, 23, 42, 0.08)'
          },
          '& .fc .fc-daygrid-event.fc-event-status-pending_confirmation': { backgroundColor: '#fef3c7', color: '#92400e' },
          '& .fc .fc-daygrid-event.fc-event-status-confirmed': { backgroundColor: '#dbeafe', color: '#1e3a8a' },
          '& .fc .fc-daygrid-event.fc-event-status-reschedule_requested': { backgroundColor: '#ede9fe', color: '#5b21b6' },
          '& .fc .fc-daygrid-event.fc-event-status-completed': { backgroundColor: '#d1fae5', color: '#065f46' },
          '& .fc .fc-daygrid-event.fc-event-status-canceled': { backgroundColor: '#fee2e2', color: '#991b1b' }
        }}
      >
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          locale={i18n.language.startsWith('en') ? 'en' : viLocale}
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
          eventTimeFormat={{ hour: '2-digit', minute: '2-digit', hour12: false }}
          headerToolbar={{ left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek,timeGridDay' }}
          buttonText={{
            today: t('hr.interviews.calendar.today', 'Hôm nay'),
            month: t('hr.interviews.calendar.month', 'Tháng'),
            week: t('hr.interviews.calendar.week', 'Tuần'),
            day: t('hr.interviews.calendar.day', 'Ngày')
          }}
          dayCellClassNames={(arg) => {
            const date = getLocalDayStart(arg.date);
            return isSameLocalDate(date, selectedDate) ? ['fc-day-selected'] : [];
          }}
          dateClick={(arg) => setSelectedDate(getLocalDayStart(arg.date))}
          eventClick={(arg) => {
            if (arg.event.start) setSelectedDate(getLocalDayStart(arg.event.start));
            const target = interviewById.get(arg.event.id);
            if (target) handleOpenEdit(target);
          }}
          datesSet={onDatesSet}
        />
      </Box>
    </SectionCard>
  );
}
