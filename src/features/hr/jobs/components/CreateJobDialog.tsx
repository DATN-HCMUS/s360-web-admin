import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Stack,
  Step,
  StepLabel,
  Stepper
} from '@mui/material';
import { ArrowBack, ArrowForward, Close } from '@mui/icons-material';
import { useTranslation } from 'shared/hooks';
import { useCreateJobForm } from '../hooks/useCreateJobForm';
import CreateJobStep1 from './CreateJobStep1';
import CreateJobStep2 from './CreateJobStep2';
import CreateJobStep3 from './CreateJobStep3';

export type { CreateJobFormData } from '../model/createJobTypes';
export { extractCompanyFromEmail, INITIAL_FORM_DATA } from '../model/createJobTypes';
import type { CreateJobFormData } from '../model/createJobTypes';

// ==============================|| CREATE JOB DIALOG ||============================== //

interface CreateJobDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CreateJobFormData) => void;
  serverErrors?: Partial<Record<keyof CreateJobFormData, string>>;
  initialData?: Partial<CreateJobFormData>;
  dialogTitle?: string;
  submitLabel?: string;
  mode?: 'dialog' | 'page';
}

const CreateJobDialog = ({
  open,
  onClose,
  onSubmit,
  serverErrors = {},
  initialData,
  dialogTitle,
  submitLabel,
  mode = 'dialog'
}: CreateJobDialogProps) => {
  const { t } = useTranslation();
  const {
    activeStep,
    formData,
    errors,
    STEP_LABELS,
    industries,
    filteredJobFunctions,
    experienceLevels,
    provinces,
    jobTypes,
    currencies,
    skillsOptions,
    getIndustryLabel,
    getFunctionLabel,
    getProvinceLabel,
    handleChange,
    handleRichTextChange,
    handleSelectChange,
    handleMultiSelectChange,
    handleNext,
    handleBack,
    handleSubmit,
    handleDialogClose
  } = useCreateJobForm({ open, serverErrors, initialData, onClose, onSubmit });

  const isPageMode = mode === 'page';

  const headerContent = (
    <>
      <div style={{ fontWeight: 700, fontSize: '1.125rem' }}>{dialogTitle || t('createJob.title')}</div>
      <Stepper activeStep={activeStep} sx={{ mt: 2, mb: 0.5 }}>
        {STEP_LABELS.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>
    </>
  );

  const stepContent = (
    <>
      {activeStep === 0 && (
        <CreateJobStep1
          formData={formData}
          errors={errors}
          industries={industries}
          filteredJobFunctions={filteredJobFunctions}
          experienceLevels={experienceLevels}
          provinces={provinces}
          jobTypes={jobTypes}
          currencies={currencies}
          onTextChange={handleChange}
          onSelectChange={handleSelectChange}
          onRichTextChange={handleRichTextChange}
        />
      )}
      {activeStep === 1 && (
        <CreateJobStep2
          formData={formData}
          errors={errors}
          skillsOptions={skillsOptions}
          onTextChange={handleChange}
          onSelectChange={handleSelectChange}
          onMultiSelectChange={handleMultiSelectChange}
          onRichTextChange={handleRichTextChange}
        />
      )}
      {activeStep === 2 && (
        <CreateJobStep3
          formData={formData}
          industries={industries}
          jobFunctions={[]}
          provinces={provinces}
          currencies={currencies}
          getIndustryLabel={getIndustryLabel}
          getFunctionLabel={getFunctionLabel}
          getProvinceLabel={getProvinceLabel}
          skillsOptions={skillsOptions}
        />
      )}
    </>
  );

  const footerActions = (
    <>
      {activeStep > 0 && (
        <Button onClick={handleBack} startIcon={<ArrowBack />} sx={{ mr: 'auto' }}>
          {t('createJob.back')}
        </Button>
      )}
      <Box sx={{ flex: activeStep === 0 ? 1 : 'none' }} />
      {activeStep < STEP_LABELS.length - 1 ? (
        <Button variant="contained" onClick={handleNext} endIcon={<ArrowForward />}>
          {t('createJob.next')}
        </Button>
      ) : (
        <Button variant="contained" onClick={handleSubmit}>
          {submitLabel || (formData.publishDate ? 'Lên lịch công việc' : 'Đăng công việc')}
        </Button>
      )}
    </>
  );

  if (isPageMode) {
    return (
      <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
        <Box sx={{ p: { xs: 2, md: 3 }, pb: 0, position: 'relative' }}>
          {headerContent}
          <IconButton onClick={handleDialogClose} sx={{ position: 'absolute', right: 12, top: 12, color: 'text.secondary' }}>
            <Close />
          </IconButton>
        </Box>
        <Box sx={{ px: { xs: 2, md: 3 }, pt: 3 }}>{stepContent}</Box>
        <Stack direction="row" alignItems="center" sx={{ px: { xs: 2, md: 3 }, pb: 2.5, pt: 2 }}>
          {footerActions}
        </Stack>
      </Paper>
    );
  }

  return (
    <Dialog open={open} onClose={handleDialogClose} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: 3, overflow: 'visible' } }}>
      <DialogTitle sx={{ pb: 0, pr: 6 }}>
        {headerContent}
        <IconButton onClick={handleDialogClose} sx={{ position: 'absolute', right: 12, top: 12, color: 'text.secondary' }}>
          <Close />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ pt: 3 }}>{stepContent}</DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5, pt: 1 }}>{footerActions}</DialogActions>
    </Dialog>
  );
};

export default CreateJobDialog;
