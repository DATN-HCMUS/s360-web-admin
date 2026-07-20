import type { Dispatch } from 'react';
import { useTranslation } from 'react-i18next';
import {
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
  TextField,
  Typography
} from '@mui/material';
import DialogHeader from 'shared/ui/components/DialogHeader';
import { DataErrorState } from 'shared/ui/components/DataStates';
import type { EditInterviewFormState, EditInterviewFormAction } from '../model/interviewFormModel';
import type { InterviewStatus } from '../model/types';
import type { InterviewLocationMode } from '../model/interviewHelpers';
import { allowedStatusTransitions, interviewStatusOptions } from '../model/interviewHelpers';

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
  jobId?: string;
}

interface EditInterviewDialogProps {
  open: boolean;
  onClose: () => void;
  editForm: EditInterviewFormState;
  dispatchEditForm: Dispatch<EditInterviewFormAction>;
  activeMembers: ActiveMember[];
  editInterviewerLabel: string;
  onSubmit: () => void;
  isSubmitting: boolean;
  jobs?: Job[];
  interviewableCandidates?: Candidate[];
  currentCandidateName?: string;
}

export default function EditInterviewDialog({
  open,
  onClose,
  editForm,
  dispatchEditForm,
  activeMembers,
  editInterviewerLabel,
  onSubmit,
  isSubmitting,
  jobs = [],
  interviewableCandidates = [],
  currentCandidateName
}: EditInterviewDialogProps) {
  const { t } = useTranslation();
  const hasCurrentCandidateInOptions = interviewableCandidates.some((c) => c.applicationId === editForm.editApplicationId);
  const isReadOnly = editForm.editStatus === 'completed' || editForm.editStatus === 'canceled';

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogHeader
        title={isReadOnly ? t('hr.interviews.edit.dialogTitleView', 'Chi tiết lịch phỏng vấn') : t('hr.interviews.edit.dialogTitle', 'Chỉnh sửa lịch phỏng vấn')}
        onClose={onClose}
      />
      <DialogContent sx={{ pt: 2.5 }}>
        <Stack spacing={2} mt={1}>
          {editForm.editError && <DataErrorState message={editForm.editError} sx={{ p: 0 }} />}

          <Typography variant="subtitle2" color="text.secondary" sx={{ letterSpacing: 0.3 }}>
            {t('hr.interviews.edit.sectionBasic', 'Thông tin cơ bản')}
          </Typography>

          <TextField
            label={t('hr.interviews.edit.fieldTitle', 'Tiêu đề')}
            value={editForm.editTitle}
            onChange={(e) => dispatchEditForm({ type: 'set', field: 'editTitle', value: e.target.value })}
            fullWidth
          />

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                type="date"
                label={t('hr.interviews.edit.fieldDate', 'Ngày phỏng vấn')}
                value={editForm.editInterviewDate}
                onChange={(e) => dispatchEditForm({ type: 'set', field: 'editInterviewDate', value: e.target.value })}
                fullWidth
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                type="time"
                label={t('hr.interviews.edit.fieldFrom', 'Giờ bắt đầu')}
                value={editForm.editInterviewTime}
                onChange={(e) => dispatchEditForm({ type: 'set', field: 'editInterviewTime', value: e.target.value })}
                fullWidth
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                type="number"
                label={t('hr.interviews.edit.fieldDuration', 'Thời lượng (phút)')}
                value={editForm.editDurationMinutes}
                onChange={(e) => dispatchEditForm({ type: 'set', field: 'editDurationMinutes', value: Number(e.target.value) })}
                fullWidth
              />
            </Grid>
          </Grid>

          <Divider />

          <Typography variant="subtitle2" color="text.secondary" sx={{ letterSpacing: 0.3 }}>
            {t('hr.interviews.edit.sectionLocation', 'Hình thức và địa điểm')}
          </Typography>

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <FormControl fullWidth>
                <InputLabel>{t('hr.interviews.edit.fieldMode', 'Hình thức')}</InputLabel>
                <Select
                  value={editForm.editMode}
                  label={t('hr.interviews.edit.fieldMode', 'Hình thức')}
                  onChange={(e) => dispatchEditForm({ type: 'set', field: 'editMode', value: e.target.value as InterviewLocationMode })}
                >
                  <MenuItem value="online">{t('hr.interviews.edit.modeOnline', 'Trực tuyến')}</MenuItem>
                  <MenuItem value="offline">{t('hr.interviews.edit.modeOffline', 'Trực tiếp')}</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label={t('hr.interviews.edit.fieldLocation', 'Địa điểm')}
                value={editForm.editLocation}
                onChange={(e) => dispatchEditForm({ type: 'set', field: 'editLocation', value: e.target.value })}
                fullWidth
                disabled={editForm.editMode !== 'offline'}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label={t('hr.interviews.edit.fieldMeetingUrl', 'Link cuộc họp')}
                value={editForm.editMeetingUrl}
                onChange={(e) => dispatchEditForm({ type: 'set', field: 'editMeetingUrl', value: e.target.value })}
                fullWidth
                disabled={editForm.editMode !== 'online'}
              />
            </Grid>
          </Grid>

          <Divider />

          {(jobs.length > 0 || interviewableCandidates.length > 0) && (
            <>
              <Typography variant="subtitle2" color="text.secondary" sx={{ letterSpacing: 0.3 }}>
                Gán ứng viên và vị trí
              </Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FormControl fullWidth>
                    <InputLabel>Vị trí tuyển dụng</InputLabel>
                    <Select
                      value={editForm.editJobId}
                      label="Vị trí tuyển dụng"
                      onChange={(e) => {
                        dispatchEditForm({ type: 'set', field: 'editJobId', value: e.target.value });
                        dispatchEditForm({ type: 'set', field: 'editApplicationId', value: '' });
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
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FormControl fullWidth disabled={!editForm.editJobId}>
                    <InputLabel>Ứng viên</InputLabel>
                    <Select
                      value={editForm.editApplicationId}
                      label="Ứng viên"
                      onChange={(e) => dispatchEditForm({ type: 'set', field: 'editApplicationId', value: e.target.value })}
                    >
                      <MenuItem value="">Không chọn</MenuItem>
                      {editForm.editApplicationId && !hasCurrentCandidateInOptions && (
                        <MenuItem value={editForm.editApplicationId}>
                          {currentCandidateName || editForm.editApplicationId}
                        </MenuItem>
                      )}
                      {interviewableCandidates
                        .filter((c) => !editForm.editJobId || c.jobId === editForm.editJobId || true)
                        .map((c) => (
                          <MenuItem key={c.applicationId} value={c.applicationId}>
                            {c.candidate.fullName || c.candidate.email || c.applicationId}
                          </MenuItem>
                        ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
              <Divider />
            </>
          )}

          <Typography variant="subtitle2" color="text.secondary" sx={{ letterSpacing: 0.3 }}>
            {t('hr.interviews.edit.sectionStatus', 'Trạng thái và người phỏng vấn')}
          </Typography>

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <FormControl fullWidth>
                <InputLabel>{t('hr.interviews.edit.fieldStatus', 'Trạng thái')}</InputLabel>
                <Select
                  value={editForm.editStatus}
                  label={t('hr.interviews.edit.fieldStatus', 'Trạng thái')}
                  onChange={(e) => dispatchEditForm({ type: 'set', field: 'editStatus', value: e.target.value as InterviewStatus })}
                >
                  {interviewStatusOptions
                    .filter((option) => (allowedStatusTransitions[editForm.editSourceStatus] ?? []).includes(option.value))
                    .map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {t('hr.interviews.status.' + option.value, option.label)}
                      </MenuItem>
                    ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid size={{ xs: 12, sm: 8 }}>
              <FormControl fullWidth>
                <InputLabel>{t('hr.interviews.edit.fieldInterviewers', 'Danh sách người phỏng vấn')}</InputLabel>
                <Select
                  multiple
                  value={editForm.editInterviewerIds}
                  label={t('hr.interviews.edit.fieldInterviewers', 'Danh sách người phỏng vấn')}
                  onChange={(e) => {
                    const value = e.target.value;
                    dispatchEditForm({
                      type: 'set',
                      field: 'editInterviewerIds',
                      value: typeof value === 'string' ? value.split(',') : value
                    });
                  }}
                  renderValue={() => editInterviewerLabel}
                >
                  {activeMembers.map((member) => (
                    <MenuItem key={member.accountId} value={member.accountId}>
                      <Checkbox checked={editForm.editInterviewerIds.includes(member.accountId)} />
                      <ListItemText primary={member.email || member.accountId} secondary={member.role} />
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t('hr.interviews.edit.fieldInterviewerName', 'Tên người phỏng vấn (Guest)')}
                value={editForm.editInterviewerName}
                onChange={(e) => dispatchEditForm({ type: 'set', field: 'editInterviewerName', value: e.target.value })}
                fullWidth
                helperText={t('hr.interviews.edit.fieldInterviewerNameHelper', 'Nhập nếu là người phỏng vấn ngoài hệ thống (Guest)')}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t('hr.interviews.edit.fieldInterviewerEmail', 'Email người phỏng vấn')}
                value={editForm.editInterviewerEmail}
                onChange={(e) => dispatchEditForm({ type: 'set', field: 'editInterviewerEmail', value: e.target.value })}
                fullWidth
                helperText={t('hr.interviews.edit.fieldInterviewerEmailHelper', 'Email để gửi thông báo lịch hẹn ngoài hệ thống')}
              />
            </Grid>
          </Grid>

          <Typography variant="subtitle2" color="text.secondary" sx={{ letterSpacing: 0.3 }}>
            {t('hr.interviews.edit.sectionNote', 'Ghi chú')}
          </Typography>

          <TextField
            label={t('hr.interviews.edit.fieldNote', 'Ghi chú (dùng làm lý do hủy nếu chọn trạng thái Đã hủy)')}
            value={editForm.editNote}
            onChange={(e) => dispatchEditForm({ type: 'set', field: 'editNote', value: e.target.value })}
            fullWidth
            multiline
            minRows={2}
          />
        </Stack>
      </DialogContent>
      <Divider />
      <DialogActions sx={{ px: 3, py: 2 }}>
        {isReadOnly ? (
          <Button variant="contained" onClick={onClose}>
            {t('common.close', 'Đóng')}
          </Button>
        ) : (
          <>
            <Button onClick={onClose}>{t('hr.interviews.edit.cancel', 'Hủy')}</Button>
            <Button variant="contained" onClick={onSubmit} disabled={isSubmitting}>
              {t('hr.interviews.edit.submit', 'Lưu thay đổi')}
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
}
