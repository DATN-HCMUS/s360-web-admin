import { Controller, type Control, type FieldErrors, type FieldValues, type Path } from 'react-hook-form';
import { Grid, InputAdornment, MenuItem, Stack, TextField, Typography } from '@mui/material';

interface ScholarshipStatusOption {
  value: string;
  label: string;
}

interface ScholarshipFormCoreSectionsProps<TForm extends FieldValues> {
  control: Control<TForm>;
  errors: FieldErrors<TForm>;
  statusOptions: ScholarshipStatusOption[];
}

const ScholarshipFormCoreSections = <TForm extends FieldValues>({
  control,
  errors,
  statusOptions
}: ScholarshipFormCoreSectionsProps<TForm>) => {
  return (
    <>
      <Stack>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Basic Information
        </Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name={'title' as Path<TForm>}
              control={control}
              rules={{ required: 'Title is required' }}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  label="Scholarship Title"
                  error={Boolean(errors.title)}
                  helperText={errors.title?.message as string | undefined}
                />
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name={'company' as Path<TForm>}
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  label="Company Name"
                  disabled
                  error={Boolean(errors.company)}
                  helperText="Auto-filled with logged-in company"
                />
              )}
            />
          </Grid>
          <Grid size={12}>
            <Controller
              name={'description' as Path<TForm>}
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  label="Description"
                  multiline
                  rows={3}
                  error={Boolean(errors.description)}
                  helperText={errors.description?.message as string | undefined}
                />
              )}
            />
          </Grid>
        </Grid>
      </Stack>

      <Stack>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Financial Information
        </Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name={'amount' as Path<TForm>}
              control={control}
              rules={{ required: 'Amount is required' }}
              render={({ field: { onChange, value, ...field } }) => {
                const displayValue = value ? Number(value).toLocaleString('en-US') : '';

                const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
                  const rawValue = e.target.value;

                  const numericValue = rawValue.replace(/\D/g, '');

                  onChange(numericValue ? Number(numericValue) : '');
                };

                return (
                  <TextField
                    {...field}
                    fullWidth
                    label="Amount"
                    type="text"
                    value={displayValue}
                    onChange={handleInputChange}
                    error={Boolean(errors.amount)}
                    helperText={errors.amount?.message as string | undefined}
                    InputProps={{
                      startAdornment: <InputAdornment position="start">$</InputAdornment>
                    }}
                  />
                );
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name={'amountCurrency' as Path<TForm>}
              control={control}
              render={({ field }) => <TextField {...field} fullWidth label="Currency" defaultValue="USD" />}
            />
          </Grid>
        </Grid>
      </Stack>

      <Stack>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Requirements
        </Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name={'minGPA' as Path<TForm>}
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  type="number"
                  inputProps={{ step: 0.1, min: 0, max: 4 }}
                  label="Minimum GPA"
                  error={Boolean(errors.minGPA)}
                  helperText={errors.minGPA?.message as string | undefined}
                />
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name={'totalSlots' as Path<TForm>}
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  type="number"
                  label="Total Slots"
                  error={Boolean(errors.totalSlots)}
                  helperText={errors.totalSlots?.message as string | undefined}
                />
              )}
            />
          </Grid>
        </Grid>
      </Stack>

      <Stack>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Dates & Status
        </Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name={'deadline' as Path<TForm>}
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  type="date"
                  label="Deadline"
                  InputLabelProps={{ shrink: true }}
                  error={Boolean(errors.deadline)}
                  helperText={errors.deadline?.message as string | undefined}
                />
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name={'status' as Path<TForm>}
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  select
                  label="Status"
                  error={Boolean(errors.status)}
                  helperText={errors.status?.message as string | undefined}
                >
                  {statusOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
          </Grid>
        </Grid>
      </Stack>
    </>
  );
};

export default ScholarshipFormCoreSections;
