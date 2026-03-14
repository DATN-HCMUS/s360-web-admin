import { useParams, useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { Box, Button, TextField, Stack, Typography, CircularProgress, Alert, Grid, Chip, InputAdornment, MenuItem, Paper } from '@mui/material';
import { ArrowBack, Save } from '@mui/icons-material';
import { useScholarshipDetail, useUpdateScholarship } from 'services/scholarshipService';
import type { Scholarship, ScholarshipStatus, ScholarshipRequirement } from 'types';
import { useState, useEffect } from 'react';

interface ScholarshipEditFormData extends Omit<Scholarship, 'requirements'> {
  requirements?: string[];
}

export default function ScholarshipEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [benefitsInput, setBenefitsInput] = useState('');
  const [requirementsInput, setRequirementsInput] = useState('');
  const [majorsInput, setMajorsInput] = useState('');

  const { data: scholarship, isLoading: isLoadingDetail } = useScholarshipDetail(id || '');
  const updateMutation = useUpdateScholarship();

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    reset
  } = useForm<ScholarshipEditFormData>({
    defaultValues: {
      id: '',
      title: '',
      company: '',
      description: '',
      amount: 0,
      amountCurrency: 'USD',
      deadline: new Date().toISOString().split('T')[0],
      status: 'draft' as ScholarshipStatus,
      totalSlots: 1,
      minGPA: 0,
      targetMajors: [],
      requirements: [],
      benefits: [],
      applicationCount: 0,
      awardedCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  });

  const formValues = watch();

  useEffect(() => {
    if (scholarship) {
      reset({
        ...scholarship,
        requirements: (scholarship.requirements || []).map((req) => (typeof req === 'string' ? req : req.title))
      });
    }
  }, [scholarship, reset]);

  const handleAddBenefit = () => {
    if (benefitsInput.trim()) {
      const current = formValues.benefits || [];
      setValue('benefits', [...current, benefitsInput]);
      setBenefitsInput('');
    }
  };

  const handleAddRequirement = () => {
    if (requirementsInput.trim()) {
      const current = formValues.requirements || [];
      setValue('requirements', [...current, requirementsInput]);
      setRequirementsInput('');
    }
  };

  const handleAddMajor = () => {
    if (majorsInput.trim()) {
      const current = formValues.targetMajors || [];
      setValue('targetMajors', [...current, majorsInput]);
      setMajorsInput('');
    }
  };

  const handleRemove = (array: string[], index: number, field: 'benefits' | 'requirements' | 'targetMajors') => {
    setValue(
      field,
      array.filter((_, i) => i !== index)
    );
  };

  const onSubmit = async (data: ScholarshipEditFormData) => {
    if (!id) return;
    try {
      // Remove read-only fields and ensure number types are correct
      const { id: _id, createdAt, updatedAt, applicationCount, awardedCount, amountCurrency, ...updateData } = data;

      const submitData = {
        ...updateData,
        amount: Number(updateData.amount),
        totalSlots: Number(updateData.totalSlots),
        minGPA: Number(updateData.minGPA),
        requirements: (data.requirements || []).map((title, index): ScholarshipRequirement => ({
          id: `req-${index + 1}`,
          title
        }))
      };

      await updateMutation.mutateAsync({ id, scholarship: submitData });
      navigate('/hr/scholarships');
    } catch (error) {
      console.error('Update scholarship error:', error);
    }
  };

  if (isLoadingDetail) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Grid container spacing={3}>
      <Grid size={12}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/hr/scholarships')} sx={{ mb: 2 }}>
          Back to Scholarships
        </Button>
      </Grid>
      <Grid size={12}>
        <Stack spacing={2}>
          <Stack spacing={0.5}>
            <Typography variant="h3">Edit Scholarship</Typography>
            <Typography variant="body2" color="text.secondary">
              Update scholarship information and save changes.
            </Typography>
          </Stack>

          <Paper variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
          {updateMutation.isError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              Failed to update scholarship. Please try again.
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={2.5}>
              {/* Basic Information */}
              <Stack>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Basic Information
                </Typography>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller
                      name="title"
                      control={control}
                      rules={{ required: 'Title is required' }}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          label="Scholarship Title"
                          error={!!errors.title}
                          helperText={errors.title?.message}
                        />
                      )}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller
                      name="company"
                      control={control}
                      rules={{ required: 'Company is required' }}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          label="Company Name"
                          error={!!errors.company}
                          helperText={errors.company?.message}
                        />
                      )}
                    />
                  </Grid>
                  <Grid size={12}>
                    <Controller
                      name="description"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          label="Description"
                          multiline
                          rows={3}
                          error={!!errors.description}
                          helperText={errors.description?.message}
                        />
                      )}
                    />
                  </Grid>
                </Grid>
              </Stack>

              {/* Financial Information */}
              <Stack>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Financial Information
                </Typography>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller
                      name="amount"
                      control={control}
                      rules={{ required: 'Amount is required' }}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          type="number"
                          label="Amount"
                          error={!!errors.amount}
                          helperText={errors.amount?.message}
                          InputProps={{
                            startAdornment: <InputAdornment position="start">$</InputAdornment>
                          }}
                        />
                      )}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller
                      name="amountCurrency"
                      control={control}
                      render={({ field }) => <TextField {...field} fullWidth label="Currency" defaultValue="USD" />}
                    />
                  </Grid>
                </Grid>
              </Stack>

              {/* Requirements */}
              <Stack>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Requirements
                </Typography>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller
                      name="minGPA"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          type="number"
                          inputProps={{ step: 0.1, min: 0, max: 4 }}
                          label="Minimum GPA"
                          error={!!errors.minGPA}
                          helperText={errors.minGPA?.message}
                        />
                      )}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller
                      name="totalSlots"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          type="number"
                          label="Total Slots"
                          error={!!errors.totalSlots}
                          helperText={errors.totalSlots?.message}
                        />
                      )}
                    />
                  </Grid>
                </Grid>
              </Stack>

              {/* Target Majors */}
              <Stack>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Target Majors
                </Typography>
                <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
                  <TextField
                    size="small"
                    label="Add major"
                    value={majorsInput}
                    onChange={(e) => setMajorsInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddMajor()}
                    fullWidth
                  />
                  <Button onClick={handleAddMajor} variant="contained">
                    Add
                  </Button>
                </Stack>
                <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ gap: 1 }}>
                  {formValues.targetMajors?.map((major, idx) => (
                    <Chip key={idx} label={major} onDelete={() => handleRemove(formValues.targetMajors || [], idx, 'targetMajors')} />
                  ))}
                </Stack>
              </Stack>

              {/* Requirements Text */}
              <Stack>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Requirements
                </Typography>
                <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
                  <TextField
                    size="small"
                    label="Add requirement"
                    value={requirementsInput}
                    onChange={(e) => setRequirementsInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddRequirement()}
                    fullWidth
                  />
                  <Button onClick={handleAddRequirement} variant="contained">
                    Add
                  </Button>
                </Stack>
                <Stack direction="row" flexWrap="wrap" sx={{ gap: 1 }}>
                  {formValues.requirements?.map((req, idx) => (
                    <Chip key={idx} label={req} onDelete={() => handleRemove(formValues.requirements || [], idx, 'requirements')} sx={{ maxWidth: '100%' }} />
                  ))}
                </Stack>
              </Stack>

              {/* Benefits */}
              <Stack>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Benefits
                </Typography>
                <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
                  <TextField
                    size="small"
                    label="Add benefit"
                    value={benefitsInput}
                    onChange={(e) => setBenefitsInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddBenefit()}
                    fullWidth
                  />
                  <Button onClick={handleAddBenefit} variant="contained">
                    Add
                  </Button>
                </Stack>
                <Stack direction="row" flexWrap="wrap" sx={{ gap: 1 }}>
                  {formValues.benefits?.map((benefit, idx) => (
                    <Chip key={idx} label={benefit} onDelete={() => handleRemove(formValues.benefits || [], idx, 'benefits')} sx={{ maxWidth: '100%' }} />
                  ))}
                </Stack>
              </Stack>

              {/* Dates and Status */}
              <Stack>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Dates & Status
                </Typography>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller
                      name="deadline"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          type="date"
                          label="Deadline"
                          InputLabelProps={{ shrink: true }}
                          error={!!errors.deadline}
                          helperText={errors.deadline?.message}
                        />
                      )}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller
                      name="status"
                      control={control}
                      render={({ field }) => (
                        <TextField {...field} fullWidth select label="Status" error={!!errors.status} helperText={errors.status?.message}>
                          <MenuItem value="draft">Draft</MenuItem>
                          <MenuItem value="pending">Pending</MenuItem>
                          <MenuItem value="active">Active</MenuItem>
                          <MenuItem value="expired">Expired</MenuItem>
                          <MenuItem value="closed">Closed</MenuItem>
                        </TextField>
                      )}
                    />
                  </Grid>
                </Grid>
              </Stack>

              {/* Form Actions */}
              <Stack direction="row" spacing={2} sx={{ mt: 4, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                <Button variant="outlined" onClick={() => navigate('/hr/scholarships')} disabled={updateMutation.isPending}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={updateMutation.isPending ? <CircularProgress size={20} /> : <Save />}
                  disabled={updateMutation.isPending}
                >
                  {updateMutation.isPending ? 'Updating...' : 'Update Scholarship'}
                </Button>
              </Stack>
            </Stack>
          </form>
          </Paper>
        </Stack>
      </Grid>
    </Grid>
  );
}
