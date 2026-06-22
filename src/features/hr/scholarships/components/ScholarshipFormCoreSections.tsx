import { Controller, type Control, type FieldErrors, type FieldValues, type Path } from 'react-hook-form';
import { Grid, InputAdornment, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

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
  const { t } = useTranslation();
  return (
    <>
      <Stack>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Thông tin cơ bản
        </Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name={'title' as Path<TForm>}
              control={control}
              rules={{ required: 'Tiêu đề là bắt buộc' }}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  label={t('scholarships.formTitle')}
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
                  label={t('scholarships.formCompanyName')}
                  disabled
                  error={Boolean(errors.company)}
                  helperText={t('scholarships.formCompanyHelper')}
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
                  label={t('scholarships.formDescription')}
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
          Thông tin tài chính
        </Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name={'amount' as Path<TForm>}
              control={control}
              rules={{ required: 'Số tiền là bắt buộc' }}
              render={({ field: { onChange, value, ...field } }) => {
                const displayValue = value ? Number(value).toLocaleString('vi-VN') : '';

                const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
                  const rawValue = e.target.value;

                  const numericValue = rawValue.replace(/\D/g, '');

                  onChange(numericValue ? Number(numericValue) : '');
                };

                return (
                  <TextField
                    {...field}
                    fullWidth
                    label={t('scholarships.formAmount')}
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
              render={({ field }) => <TextField {...field} fullWidth label={t('scholarships.formCurrency')} defaultValue="VND" />}
            />
          </Grid>
        </Grid>
      </Stack>

      <Stack>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Yêu cầu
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
                  label={t('scholarships.formMinGpa')}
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
                  label={t('scholarships.formTotalSlots')}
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
          Ngày và trạng thái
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
                  label={t('scholarships.formDeadline')}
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
                  label={t('scholarships.formStatus')}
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
