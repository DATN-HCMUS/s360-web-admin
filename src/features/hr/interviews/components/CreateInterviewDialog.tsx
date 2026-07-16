import { Dispatch, useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  FormControl,
  Grid,
  InputLabel,
  ListItemText,
  MenuItem,
  Select,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography
} from '@mui/material';
import DialogHeader from 'shared/ui/components/DialogHeader';
import { DataErrorState } from 'shared/ui/components/DataStates';
import type { CreateInterviewFormState, CreateInterviewFormAction } from '../model/interviewFormModel';
import type { InterviewLocationMode } from '../model/interviewHelpers';
import CreateInterviewSingleSection from './CreateInterviewSingleSection';

interface ActiveMember {
  accountId: string;
  email: string | null;
  role: string;
}

interface Job {
  id: string;
  title: string;
}

interface Candidate {
  applicationId: string;
  candidate: { fullName: string | null; email: string | null };
}

interface CreateInterviewDialogProps {
  open: boolean;
  onClose: () => void;
  createForm: CreateInterviewFormState;
  dispatchCreateForm: Dispatch<CreateInterviewFormAction>;
  jobs: Job[];
  activeMembers: ActiveMember[];
  interviewableCandidates: Candidate[];
  isCandidatesLoading: boolean;
  isCandidatesError: boolean;
  candidateStatusesLabel: string;
  selectedInterviewerLabel: string;
  onSubmit: (options?: { selectedStartTimes?: string[] }) => void;
  isSubmitting: boolean;
}

export default function CreateInterviewDialog({
  open,
  onClose,
  createForm,
  dispatchCreateForm,
  jobs,
  activeMembers,
  interviewableCandidates,
  isCandidatesLoading,
  isCandidatesError,
  candidateStatusesLabel,
  selectedInterviewerLabel,
  onSubmit,
  isSubmitting
}: CreateInterviewDialogProps) {
  const { t } = useTranslation();
  
  const [selectedSlotTimes, setSelectedSlotTimes] = useState<string[]>([]);

  const expectedSlots = useMemo(() => {
    if (createForm.createMode !== 'slots') return [];
    if (!createForm.interviewDate || !createForm.slotStart || !createForm.slotEnd || !createForm.durationMinutes) return [];

    const slots: Array<{ startTime: string; endTime: string }> = [];
    try {
      const [startHour, startMin] = createForm.slotStart.split(':').map(Number);
      const [endHour, endMin] = createForm.slotEnd.split(':').map(Number);

      const startDate = new Date(2026, 0, 1, startHour, startMin, 0, 0);
      const endDate = new Date(2026, 0, 1, endHour, endMin, 0, 0);

      if (startDate >= endDate || createForm.durationMinutes <= 0) return [];

      let pointer = new Date(startDate);
      while (pointer < endDate) {
        const slotStart = new Date(pointer);
        const slotEnd = new Date(pointer.getTime() + createForm.durationMinutes * 60000);

        if (slotEnd > endDate) break;

        const formatTime = (d: Date) =>
          `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

        slots.push({
          startTime: formatTime(slotStart),
          endTime: formatTime(slotEnd)
        });

        pointer = slotEnd;
      }
    } catch {
      // ignore
    }
    return slots;
  }, [createForm.createMode, createForm.interviewDate, createForm.slotStart, createForm.slotEnd, createForm.durationMinutes]);

  useEffect(() => {
    if (expectedSlots.length > 0) {
      setSelectedSlotTimes(expectedSlots.map((s) => s.startTime));
    } else {
      setSelectedSlotTimes([]);
    }
  }, [expectedSlots]);

  const handleSubmit = () => {
    if (createForm.createMode === 'slots') {
      onSubmit({ selectedStartTimes: selectedSlotTimes });
    } else {
      onSubmit();
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogHeader title={t('hr.interviews.create.dialogTitle', 'Tạo lịch phỏng vấn mới')} onClose={onClose} />
      <DialogContent sx={{ pt: 0 }}>
        <Stack spacing={2} mt={1}>
          {createForm.createError && <DataErrorState message={createForm.createError} sx={{ p: 0 }} />}

          {createForm.createMode === 'single' && activeMembers.length === 0 && (
            <Alert severity="warning">
              {t(
                'hr.interviews.create.noMembersWarning',
                'Không có thành viên active trong công ty. Bạn cần thêm thành viên trước khi tạo lịch.'
              )}
            </Alert>
          )}

          <Tabs value={createForm.createMode} onChange={(_, value) => dispatchCreateForm({ type: 'set', field: 'createMode', value })}>
            <Tab value="single" label={t('hr.interviews.create.typeSingle', 'Một lịch')} />
            <Tab value="slots" label={t('hr.interviews.create.typeSlots', 'Tạo nhiều slot')} />
          </Tabs>

          <Divider />

          <Typography variant="subtitle2" color="text.secondary" sx={{ letterSpacing: 0.3 }}>
            {t('hr.interviews.create.sectionBasic', 'Thông tin cơ bản')}
          </Typography>

          <TextField
            label={t('hr.interviews.create.fieldTitle', 'Tiêu đề')}
            value={createForm.title}
            onChange={(e) => dispatchCreateForm({ type: 'set', field: 'title', value: e.target.value })}
            fullWidth
          />

          {createForm.createMode === 'single' && (
            <CreateInterviewSingleSection
              createForm={createForm}
              dispatchCreateForm={dispatchCreateForm}
              jobs={jobs}
              interviewableCandidates={interviewableCandidates}
              isCandidatesLoading={isCandidatesLoading}
              isCandidatesError={isCandidatesError}
              candidateStatusesLabel={candidateStatusesLabel}
            />
          )}

          {createForm.createMode === 'slots' && (
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  type="date"
                  label={t('hr.interviews.create.fieldDate', 'Ngày')}
                  value={createForm.interviewDate}
                  onChange={(e) => dispatchCreateForm({ type: 'set', field: 'interviewDate', value: e.target.value })}
                  fullWidth
                  slotProps={{ inputLabel: { shrink: true } }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  type="time"
                  label={t('hr.interviews.create.fieldFrom', 'Từ')}
                  value={createForm.slotStart}
                  onChange={(e) => dispatchCreateForm({ type: 'set', field: 'slotStart', value: e.target.value })}
                  fullWidth
                  slotProps={{ inputLabel: { shrink: true } }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  type="time"
                  label={t('hr.interviews.create.fieldTo', 'Đến')}
                  value={createForm.slotEnd}
                  onChange={(e) => dispatchCreateForm({ type: 'set', field: 'slotEnd', value: e.target.value })}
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
                label={t('hr.interviews.create.fieldDuration', 'Thời lượng (phút)')}
                value={createForm.durationMinutes}
                onChange={(e) => dispatchCreateForm({ type: 'set', field: 'durationMinutes', value: Number(e.target.value) })}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <FormControl fullWidth>
                <InputLabel>{t('hr.interviews.create.fieldMode', 'Hình thức')}</InputLabel>
                <Select
                  value={createForm.mode}
                  label={t('hr.interviews.create.fieldMode', 'Hình thức')}
                  onChange={(e) => dispatchCreateForm({ type: 'set', field: 'mode', value: e.target.value as InterviewLocationMode })}
                >
                  <MenuItem value="online">{t('hr.interviews.create.modeOnline', 'Trực tuyến')}</MenuItem>
                  <MenuItem value="offline">{t('hr.interviews.create.modeOffline', 'Trực tiếp')}</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label={t('hr.interviews.create.fieldLocation', 'Địa điểm / Link')}
                value={createForm.mode === 'online' ? createForm.meetingUrl : createForm.location}
                onChange={(e) =>
                  dispatchCreateForm({
                    type: 'set',
                    field: createForm.mode === 'online' ? 'meetingUrl' : 'location',
                    value: e.target.value
                  })
                }
                fullWidth
              />
            </Grid>
          </Grid>

          {createForm.createMode === 'slots' && expectedSlots.length > 0 && (
            <>
              <Divider />
              <Stack spacing={1}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="subtitle2" color="text.secondary" sx={{ letterSpacing: 0.3 }}>
                    {t('hr.interviews.create.slotsPreviewTitle', 'Xem trước danh sách slots (Tick chọn để tạo)')}
                  </Typography>
                  <Stack direction="row" spacing={1}>
                    <Button
                      size="small"
                      onClick={() => setSelectedSlotTimes(expectedSlots.map((s) => s.startTime))}
                    >
                      {t('hr.interviews.create.selectAll', 'Chọn tất cả')}
                    </Button>
                    <Button size="small" color="warning" onClick={() => setSelectedSlotTimes([])}>
                      {t('hr.interviews.create.deselectAll', 'Bỏ chọn tất cả')}
                    </Button>
                  </Stack>
                </Stack>

                <Grid container spacing={1}>
                  {expectedSlots.map((slot) => {
                    const isChecked = selectedSlotTimes.includes(slot.startTime);
                    return (
                      <Grid key={slot.startTime} size={{ xs: 6, sm: 4, md: 3 }}>
                        <Stack
                          direction="row"
                          alignItems="center"
                          spacing={1}
                          sx={{
                            border: '1px solid',
                            borderColor: isChecked ? 'primary.main' : 'divider',
                            borderRadius: 1,
                            p: 1,
                            cursor: 'pointer',
                            bgcolor: isChecked ? 'action.selected' : 'transparent',
                            transition: 'all 0.2s',
                            '&:hover': {
                              bgcolor: 'action.hover'
                            }
                          }}
                          onClick={() => {
                            if (isChecked) {
                              setSelectedSlotTimes((prev) => prev.filter((t) => t !== slot.startTime));
                            } else {
                              setSelectedSlotTimes((prev) => [...prev, slot.startTime]);
                            }
                          }}
                        >
                          <Checkbox
                            size="small"
                            checked={isChecked}
                            onChange={(e) => {
                              e.stopPropagation();
                              if (e.target.checked) {
                                setSelectedSlotTimes((prev) => [...prev, slot.startTime]);
                              } else {
                                setSelectedSlotTimes((prev) => prev.filter((t) => t !== slot.startTime));
                              }
                            }}
                          />
                          <Typography variant="body2" fontWeight={isChecked ? 'medium' : 'regular'}>
                            {slot.startTime} - {slot.endTime}
                          </Typography>
                        </Stack>
                      </Grid>
                    );
                  })}
                </Grid>
              </Stack>
            </>
          )}

          <Divider />

          <Typography variant="subtitle2" color="text.secondary" sx={{ letterSpacing: 0.3 }}>
            {t('hr.interviews.create.sectionInterviewers', 'Người phỏng vấn')}
          </Typography>

          <Grid container spacing={2}>
            <Grid size={{ xs: 12 }}>
              <FormControl fullWidth>
                <InputLabel>{t('hr.interviews.create.fieldInterviewers', 'Danh sách người phỏng vấn')}</InputLabel>
                <Select
                  multiple
                  value={createForm.selectedInterviewerIds}
                  label={t('hr.interviews.create.fieldInterviewers', 'Danh sách người phỏng vấn')}
                  onChange={(e) => {
                    const value = e.target.value;
                    dispatchCreateForm({
                      type: 'set',
                      field: 'selectedInterviewerIds',
                      value: typeof value === 'string' ? value.split(',') : value
                    });
                  }}
                  renderValue={() => selectedInterviewerLabel}
                >
                  {activeMembers.map((member) => (
                    <MenuItem key={member.accountId} value={member.accountId}>
                      <Checkbox checked={createForm.selectedInterviewerIds.includes(member.accountId)} />
                      <ListItemText primary={member.email || member.accountId} secondary={member.role} />
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t('hr.interviews.create.fieldInterviewerName', 'Tên người phỏng vấn (Guest)')}
                value={createForm.interviewerName}
                onChange={(e) => dispatchCreateForm({ type: 'set', field: 'interviewerName', value: e.target.value })}
                fullWidth
                helperText={t('hr.interviews.create.fieldInterviewerNameHelper', 'Nhập nếu là người phỏng vấn ngoài hệ thống (Guest)')}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t('hr.interviews.create.fieldInterviewerEmail', 'Email người phỏng vấn')}
                value={createForm.interviewerEmail}
                onChange={(e) => dispatchCreateForm({ type: 'set', field: 'interviewerEmail', value: e.target.value })}
                fullWidth
                helperText={t('hr.interviews.create.fieldInterviewerEmailHelper', 'Email để gửi thông báo lịch hẹn ngoài hệ thống')}
              />
            </Grid>
          </Grid>

          <Typography variant="subtitle2" color="text.secondary" sx={{ letterSpacing: 0.3 }}>
            {t('hr.interviews.create.sectionNote', 'Ghi chú thêm')}
          </Typography>

          <TextField
            label={t('hr.interviews.create.fieldNote', 'Ghi chú')}
            value={createForm.note}
            onChange={(e) => dispatchCreateForm({ type: 'set', field: 'note', value: e.target.value })}
            fullWidth
            multiline
            minRows={2}
          />
        </Stack>
      </DialogContent>
      <Divider />
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>{t('hr.interviews.create.cancel', 'Hủy')}</Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={isSubmitting || (createForm.createMode === 'slots' && selectedSlotTimes.length === 0)}
        >
          {t('hr.interviews.create.submit', 'Tạo lịch')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
