import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Button, Card, CardContent, Grid, Stack, Tab, Tabs, Typography } from '@mui/material';
import type { DatesSetArg } from '@fullcalendar/core';
import { DataEmptyState, DataErrorState, DataLoadingState } from 'shared/ui/components/DataStates';
import PageShell from 'shared/ui/components/PageShell';
import SectionCard from 'shared/ui/components/SectionCard';
import ConfirmDialog from 'shared/ui/components/ConfirmDialog';
import InterviewCard from '../components/InterviewCard';
import CreateInterviewDialog from '../components/CreateInterviewDialog';
import EditInterviewDialog from '../components/EditInterviewDialog';
import InterviewCalendarView from '../components/InterviewCalendarView';
import { useInterviewsPage } from '../hooks/useInterviewsPage';
import { formatDateLabel } from '../model/interviewHelpers';
import type { InterviewItem } from '../model/types';
import { Add } from '@mui/icons-material';

const InterviewsPage = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [completedPromptItem, setCompletedPromptItem] = useState<InterviewItem | null>(null);
  const {
    viewMode,
    setViewMode,
    monthCursor,
    setMonthCursor,
    selectedDate,
    setSelectedDate,
    statusFilter,
    setStatusFilter,
    openCreate,
    setOpenCreate,
    openEdit,
    setOpenEdit,
    deleteTarget,
    setDeleteTarget,
    createForm,
    dispatchCreateForm,
    editForm,
    dispatchEditForm,
    stats,
    isLoading,
    error,
    jobs,
    activeMembers,
    interviewableCandidates,
    isCandidatesLoading,
    isCandidatesError,
    candidateStatusesLabel,
    selectedDayItems,
    allItemsSorted,
    calendarEvents,
    interviewById,
    selectedInterviewerLabel,
    editInterviewerLabel,
    createMutation,
    generateSlotsMutation,
    updateStatusMutation,
    updateInterviewMutation,
    deleteMutation,
    handleOpenCreate,
    handleOpenEdit,
    handleCreate,
    handleSaveEdit
  } = useInterviewsPage();

  const handleCalendarDatesSet = (arg: DatesSetArg) => {
    const focusedDate = arg.view.calendar.getDate();
    const monthStart = new Date(focusedDate.getFullYear(), focusedDate.getMonth(), 1);
    setMonthCursor((prev) => {
      if (prev.getFullYear() === monthStart.getFullYear() && prev.getMonth() === monthStart.getMonth()) return prev;
      return monthStart;
    });
  };

  const statsItems = [
    { key: 'statOpen', label: t('hr.interviews.statOpen', 'Slot trống'), value: stats?.openSlots ?? 0 },
    { key: 'statBooked', label: t('hr.interviews.statBooked', 'Đã đặt lịch'), value: stats?.booked ?? 0 },
    { key: 'statCompleted', label: t('hr.interviews.statCompleted', 'Hoàn thành'), value: stats?.completed ?? 0 },
    { key: 'statUpcoming', label: t('hr.interviews.statUpcoming', 'Sắp diễn ra'), value: stats?.upcoming ?? 0 }
  ];

  return (
    <PageShell
      eyebrow={t('hr.interviews.eyebrow', 'Vận hành tuyển dụng')}
      title={t('hr.interviews.title', 'Lịch Phỏng vấn')}
      subtitle={t('hr.interviews.subtitle', 'Quản lý lịch phỏng vấn tự động và hiệu quả')}
      actions={
        <Stack direction="row" spacing={1}>
          <Tabs value={viewMode} onChange={(_, value) => setViewMode(value)}>
            <Tab value="calendar" label={t('hr.interviews.tabCalendar', 'Lịch')} />
            <Tab value="list" label={t('hr.interviews.tabList', 'Danh sách')} />
          </Tabs>
          <Button startIcon={<Add />} onClick={handleOpenCreate}>
            {t('hr.interviews.btnCreate', 'Tạo lịch')}
          </Button>
        </Stack>
      }
    >
      {/* Stats */}
      <Grid container spacing={2}>
        {statsItems.map(({ key, label, value }) => (
          <Grid key={key} size={{ xs: 12, md: 3 }}>
            <Card variant="outlined">
              <CardContent>
                <Typography color="text.secondary">{label}</Typography>
                <Typography variant="h3">{value}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {error && <DataErrorState message={t('hr.interviews.loadError', 'Không thể tải lịch phỏng vấn.')} sx={{ p: 0 }} />}

      {/* Calendar view */}
      {viewMode === 'calendar' && (
        <InterviewCalendarView
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          calendarEvents={calendarEvents}
          monthCursor={monthCursor}
          selectedDate={selectedDate}
          setSelectedDate={(d) => setSelectedDate(d)}
          interviewById={interviewById}
          handleOpenEdit={handleOpenEdit}
          onDatesSet={handleCalendarDatesSet}
        />
      )}

      {/* List section */}
      <SectionCard
        title={
          viewMode === 'calendar'
            ? t('hr.interviews.sectionTitleDay', 'Lịch ngày {{date}}', {
                date: formatDateLabel(selectedDate, i18n.language === 'en' ? 'en-US' : 'vi-VN')
              })
            : t('hr.interviews.sectionTitleAll', 'Tất cả lịch trong tháng')
        }
      >
        {isLoading ? (
          <DataLoadingState message={t('hr.interviews.loading', 'Đang tải dữ liệu...')} />
        ) : (viewMode === 'calendar' ? selectedDayItems : allItemsSorted).length === 0 ? (
          <DataEmptyState title={t('hr.interviews.emptyTitle', 'Chưa có lịch')} />
        ) : (
          <Grid container spacing={2}>
            {(viewMode === 'calendar' ? selectedDayItems : allItemsSorted).map((item) => (
              <Grid key={item.id} size={{ xs: 12, md: 6 }}>
                <InterviewCard
                  item={item}
                  onEdit={handleOpenEdit}
                  onDelete={setDeleteTarget}
                  onComplete={() => {
                    updateStatusMutation.mutate(
                      { id: item.id, status: 'completed' },
                      { onSuccess: () => setCompletedPromptItem(item) }
                    );
                  }}
                />
              </Grid>
            ))}
          </Grid>
        )}
      </SectionCard>

      {/* Dialogs */}
      <CreateInterviewDialog
        open={openCreate}
        onClose={() => setOpenCreate(false)}
        createForm={createForm}
        dispatchCreateForm={dispatchCreateForm}
        jobs={jobs}
        activeMembers={activeMembers}
        interviewableCandidates={interviewableCandidates}
        isCandidatesLoading={isCandidatesLoading}
        isCandidatesError={isCandidatesError}
        candidateStatusesLabel={candidateStatusesLabel}
        selectedInterviewerLabel={selectedInterviewerLabel}
        onSubmit={handleCreate}
        isSubmitting={createMutation.isPending || generateSlotsMutation.isPending}
      />

      {(() => {
        const activeInterview = editForm.editingInterviewId ? interviewById.get(editForm.editingInterviewId) : null;
        const currentCandidateName = activeInterview?.candidate?.fullName || activeInterview?.candidate?.email || undefined;
        return (
          <EditInterviewDialog
            open={openEdit}
            onClose={() => setOpenEdit(false)}
            editForm={editForm}
            dispatchEditForm={dispatchEditForm}
            activeMembers={activeMembers}
            editInterviewerLabel={editInterviewerLabel}
            onSubmit={handleSaveEdit}
            isSubmitting={updateInterviewMutation.isPending}
            jobs={jobs}
            interviewableCandidates={interviewableCandidates}
            currentCandidateName={currentCandidateName}
          />
        );
      })()}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t('hr.interviews.deleteTitle', 'Xóa lịch phỏng vấn?')}
        description={t('hr.interviews.deleteDescription', 'Thao tác này sẽ xóa lịch phỏng vấn vĩnh viễn và không thể hoàn tác.')}
        confirmLabel={t('hr.interviews.deleteConfirm', 'Xóa')}
        variant="danger"
        loading={deleteMutation.isPending}
        onConfirm={() => {
          if (deleteTarget) {
            deleteMutation.mutate(deleteTarget, {
              onSuccess: () => setDeleteTarget(null),
              onError: () => setDeleteTarget(null)
            });
          }
        }}
        onClose={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(completedPromptItem)}
        variant="info"
        title={t('hr.interviews.completePromptTitle', 'Phỏng vấn đã hoàn thành!')}
        description={t(
          'hr.interviews.completePromptDescription',
          'Lịch phỏng vấn đã được ghi nhận hoàn thành thành công. Bạn muốn chuyển sang Quản lý ứng viên để gửi Offer / Đánh giá hay ở lại trang Lịch để xếp vòng phỏng vấn tiếp theo?'
        )}
        confirmLabel={t('hr.interviews.completePromptConfirm', 'Chuyển đến Gửi Offer')}
        cancelLabel={t('hr.interviews.completePromptCancel', 'Ở lại trang Lịch (Xếp vòng tiếp)')}
        onConfirm={() => {
          if (completedPromptItem?.job?.id) {
            navigate(`/hr/jobs/${completedPromptItem.job.id}`);
          } else {
            navigate('/hr/jobs');
          }
          setCompletedPromptItem(null);
        }}
        onClose={() => setCompletedPromptItem(null)}
      />
    </PageShell>
  );
};

export default InterviewsPage;
