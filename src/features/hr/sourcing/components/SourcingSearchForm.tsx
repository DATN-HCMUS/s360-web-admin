import React from 'react';
import {
  Box,
  Button,
  FormControl,
  MenuItem,
  Select,
  TextField,
  Stack,
  Typography,
  CircularProgress,
  useTheme,
  alpha,
  IconButton,
  Tooltip,
  Paper
} from '@mui/material';
import { Search as SearchIcon, Tune as TuneIcon, HelpOutline as HelpIcon } from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { useJobOptions } from '../hooks/useJobOptions';
import { SourcingSearchParams } from '../model/types';
import { useTranslation } from 'react-i18next';

interface SourcingSearchFormProps {
  onSearch: (params: SourcingSearchParams) => void;
  isLoading: boolean;
}

export const SourcingSearchForm: React.FC<SourcingSearchFormProps> = ({ onSearch, isLoading }) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const { jobs, isLoading: isLoadingJobs } = useJobOptions();

  const { control, handleSubmit, watch, setValue } = useForm<SourcingSearchParams>({
    defaultValues: {
      searchType: 'JOB_BASED',
      jobId: '',
      freeQuery: ''
    }
  });

  const searchType = watch('searchType');

  const onSubmit = (data: SourcingSearchParams) => {
    onSearch(data);
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit(onSubmit)}
      sx={{
        width: '100%',
        maxWidth: 800,
        mx: 'auto'
      }}
    >
      <Paper
        elevation={0}
        sx={{
          p: 2,
          borderRadius: 5,
          border: '1px solid',
          borderColor: alpha(theme.palette.primary.main, 0.1),
          bgcolor: 'background.paper',
          boxShadow: `0 20px 50px -20px ${alpha(theme.palette.primary.main, 0.15)}`
        }}
      >
        <Stack spacing={2}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 1 }}>
            <Box
              onClick={() => setValue('searchType', searchType === 'JOB_BASED' ? 'FREE_QUERY' : 'JOB_BASED')}
              sx={{
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                px: 1.5,
                py: 0.75,
                borderRadius: 2,
                bgcolor: alpha(theme.palette.primary.main, 0.06),
                color: theme.palette.primary.main,
                transition: 'all 0.2s',
                '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.12) }
              }}
            >
              <TuneIcon sx={{ fontSize: 16 }} />
              <Typography variant="caption" fontWeight={800} sx={{ letterSpacing: 0.5 }}>
                {searchType === 'JOB_BASED' ? t('sourcing.searchTypeJob', 'THEO CÔNG VIỆC') : t('sourcing.searchTypeFree', 'TÌM KIẾM TỰ DO')}
              </Typography>
            </Box>
            <Box sx={{ flex: 1 }} />
            <Tooltip title={t('sourcing.aiHint', 'AI Sourcing Hint')}>
              <IconButton size="small">
                <HelpIcon sx={{ fontSize: 18, color: 'text.disabled' }} />
              </IconButton>
            </Tooltip>
          </Box>

          <Box sx={{ px: 1, minHeight: 60, display: 'flex', alignItems: 'center' }}>
            {searchType === 'JOB_BASED' ? (
              <FormControl fullWidth variant="standard">
                <Controller
                  name="jobId"
                  control={control}
                  rules={{ required: searchType === 'JOB_BASED' }}
                  render={({ field }) => (
                    <Select
                      {...field}
                      displayEmpty
                      disabled={isLoadingJobs}
                      sx={{
                        fontSize: '1.25rem',
                        fontWeight: 600,
                        '&:before, &:after': { display: 'none' },
                        '& .MuiSelect-select': { py: 1 }
                      }}
                      renderValue={(selected) => {
                        if (!selected)
                          return (
                            <Typography color="text.disabled" variant="h4" fontWeight={500}>
                              {t('sourcing.selectJobPlaceholder', 'Chọn một công việc...')}
                            </Typography>
                          );
                        const job = jobs.find((j) => j.id === selected);
                        return (
                          <Typography variant="h4" fontWeight={700} color="primary">
                            {job?.title}
                          </Typography>
                        );
                      }}
                    >
                      {isLoadingJobs ? (
                        <MenuItem disabled>
                          <CircularProgress size={20} sx={{ mr: 1 }} /> {t('sourcing.loadingJobs', 'Đang tải...')}
                        </MenuItem>
                      ) : jobs.length > 0 ? (
                        jobs.map((job) => (
                          <MenuItem key={job.id} value={job.id} sx={{ py: 1.5, borderRadius: 2, mx: 1, mb: 0.5 }}>
                            <Typography variant="body1" fontWeight={600}>
                              {job.title}
                            </Typography>
                          </MenuItem>
                        ))
                      ) : (
                        <MenuItem disabled>{t('sourcing.noActiveJobs', 'Không có công việc nào đang hoạt động')}</MenuItem>
                      )}
                    </Select>
                  )}
                />
              </FormControl>
            ) : (
              <Controller
                name="freeQuery"
                control={control}
                rules={{ required: searchType === 'FREE_QUERY' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    multiline
                    placeholder={t('sourcing.searchPlaceholder', 'Nhập kỹ năng, kinh nghiệm...')}
                    variant="standard"
                    InputProps={{
                      disableUnderline: true,
                      sx: { fontSize: '1.25rem', fontWeight: 500, lineHeight: 1.4 }
                    }}
                  />
                )}
              />
            )}
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', pt: 1, px: 0.5 }}>
            <Button
              type="submit"
              variant="contained"
              disabled={isLoading}
              sx={{
                borderRadius: 3.5,
                px: 5,
                py: 1.25,
                textTransform: 'none',
                fontWeight: 800,
                fontSize: '1rem',
                boxShadow: `0 8px 20px -6px ${alpha(theme.palette.primary.main, 0.5)}`,
                '&:hover': {
                  boxShadow: `0 12px 25px -6px ${alpha(theme.palette.primary.main, 0.6)}`,
                  transform: 'translateY(-1px)'
                },
                transition: 'all 0.2s'
              }}
              startIcon={isLoading ? <CircularProgress size={18} color="inherit" /> : <SearchIcon />}
            >
              {isLoading ? t('sourcing.searchingBtn', 'Đang tìm...') : t('sourcing.searchBtn', 'Tìm kiếm')}
            </Button>
          </Box>
        </Stack>
      </Paper>
    </Box>
  );
};
