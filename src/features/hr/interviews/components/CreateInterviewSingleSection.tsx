import type { Dispatch } from 'react';
import { Alert, Divider, FormControl, Grid, InputLabel, MenuItem, Select, TextField, Typography } from '@mui/material';
import { DataErrorState } from 'shared/ui/components/DataStates';
import type { CreateInterviewFormState, CreateInterviewFormAction } from '../model/interviewFormModel';
import { useTranslation } from 'react-i18next';

interface Job {
  id: string;
  title: string;
}

interface Candidate {
  applicationId: string;
  candidate: { fullName: string | null; email: string | null };
}

interface CreateInterviewSingleSectionProps {
  createForm: CreateInterviewFormState;
  dispatchCreateForm: Dispatch<CreateInterviewFormAction>;
  jobs: Job[];
  interviewableCandidates: Candidate[];
  isCandidatesLoading: boolean;
  isCandidatesError: boolean;
  candidateStatusesLabel: string;
}

export default function CreateInterviewSingleSection({
  createForm,
  dispatchCreateForm,
  jobs,
  interviewableCandidates,
  isCandidatesLoading,
  isCandidatesError,
  candidateStatusesLabel
}: CreateInterviewSingleSectionProps) {
  const { t } = useTranslation();
  return (
    <>
      <Divider />
      <Typography variant="subtitle2" color="text.secondary" sx={{ letterSpacing: 0.3 }}>
        {t('hr.interviews.create.sectionInterviewSetup', 'Thiết lập buổi phỏng vấn')}
      </Typography>

      <FormControl fullWidth>
        <InputLabel>{t('hr.interviews.create.fieldJobPosition', 'Vị trí tuyển dụng')}</InputLabel>
        <Select
          value={createForm.selectedJobId}
          label={t('hr.interviews.create.fieldJobPosition', 'Vị trí tuyển dụng')}
          onChange={(e) => dispatchCreateForm({ type: 'patch', payload: { selectedJobId: e.target.value, selectedApplicationId: '' } })}
        >
          <MenuItem value="">{t('hr.interviews.create.noJobSelected', 'Không chọn')}</MenuItem>
          {jobs.map((job) => (
            <MenuItem key={job.id} value={job.id}>
              {job.title}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <FormControl fullWidth disabled={!createForm.selectedJobId || isCandidatesLoading || isCandidatesError}>
        <InputLabel>{t('hr.interviews.create.fieldCandidate', 'Ứng viên')}</InputLabel>
        <Select
          value={createForm.selectedApplicationId}
          label={t('hr.interviews.create.fieldCandidate', 'Ứng viên')}
          onChange={(e) => dispatchCreateForm({ type: 'set', field: 'selectedApplicationId', value: e.target.value })}
        >
          {interviewableCandidates.map((item) => (
            <MenuItem key={item.applicationId} value={item.applicationId}>
              {item.candidate.fullName || item.candidate.email || t('hr.interviews.card.candidate', 'Ứng viên')}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {createForm.selectedJobId && isCandidatesLoading && (
        <Alert severity="info">{t('hr.interviews.create.loadingCandidates', 'Đang tải danh sách ứng viên...')}</Alert>
      )}
      {createForm.selectedJobId && isCandidatesError && (
        <DataErrorState message={t('interviews.candidateLoadError', 'Không thể tải danh sách ứng viên.')} sx={{ p: 0 }} />
      )}
      {createForm.selectedJobId && !isCandidatesLoading && !isCandidatesError && interviewableCandidates.length === 0 && (
        <Alert severity="info">
          {t(
            'hr.interviews.create.noEligibleCandidates',
            'Không có ứng viên hợp lệ để tạo lịch. Trạng thái hiện có: {{status}}. Hệ thống chỉ cho chọn passedcv/interview.',
            { status: candidateStatusesLabel }
          )}
        </Alert>
      )}

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            type="date"
            label={t('fields.interviewDate')}
            value={createForm.interviewDate}
            onChange={(e) => dispatchCreateForm({ type: 'set', field: 'interviewDate', value: e.target.value })}
            fullWidth
            slotProps={{ inputLabel: { shrink: true } }}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            type="time"
            label={t('fields.startTime')}
            value={createForm.interviewTime}
            onChange={(e) => dispatchCreateForm({ type: 'set', field: 'interviewTime', value: e.target.value })}
            fullWidth
            slotProps={{ inputLabel: { shrink: true } }}
          />
        </Grid>
      </Grid>
    </>
  );
}
