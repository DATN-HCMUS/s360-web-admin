import React from 'react';
import {
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Stack,
  Typography,
  CircularProgress,
  useTheme,
  alpha
} from '@mui/material';
import { 
  Search as SearchIcon, 
  WorkOutline as WorkIcon, 
  AutoAwesome as AiIcon 
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { useJobOptions } from '../hooks/useJobOptions';
import type { SourcingSearchParams, SourcingSearchType } from '../model/types';

interface SourcingSearchFormProps {
  onSearch: (params: SourcingSearchParams) => void;
  isLoading: boolean;
}

export const SourcingSearchForm: React.FC<SourcingSearchFormProps> = ({ onSearch, isLoading }) => {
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

  const handleTypeChange = (_event: React.MouseEvent<HTMLElement>, newType: SourcingSearchType | null) => {
    if (newType !== null) {
      setValue('searchType', newType);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ width: '100%' }}>
      <Stack spacing={3.5}>
        <Box>
          <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 700, color: 'text.primary', display: 'flex', alignItems: 'center', gap: 1 }}>
            <AiIcon sx={{ fontSize: 18, color: theme.palette.primary.main }} />
            Phương thức tìm kiếm
          </Typography>
          <ToggleButtonGroup
            value={searchType}
            exclusive
            onChange={handleTypeChange}
            aria-label="search type"
            size="small"
            color="primary"
            fullWidth
            sx={{
              bgcolor: alpha(theme.palette.primary.main, 0.04),
              p: 0.5,
              borderRadius: 2.5,
              border: '1px solid',
              borderColor: alpha(theme.palette.primary.main, 0.1),
              '& .MuiToggleButton-root': {
                border: 'none',
                borderRadius: 2,
                py: 1,
                fontWeight: 600,
                textTransform: 'none',
                '&.Mui-selected': {
                  bgcolor: 'white',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                  color: theme.palette.primary.main,
                  '&:hover': {
                    bgcolor: 'white',
                  }
                }
              }
            }}
          >
            <ToggleButton value="JOB_BASED">
              Theo tin tuyển dụng
            </ToggleButton>
            <ToggleButton value="FREE_QUERY">
              Tìm kiếm tự do
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>

        <Box>
          {searchType === 'JOB_BASED' ? (
            <FormControl fullWidth>
              <InputLabel id="job-select-label" sx={{ fontWeight: 500 }}>Chọn tin tuyển dụng</InputLabel>
              <Controller
                name="jobId"
                control={control}
                rules={{ required: searchType === 'JOB_BASED' }}
                render={({ field }) => (
                  <Select 
                    {...field} 
                    labelId="job-select-label" 
                    label="Chọn tin tuyển dụng" 
                    disabled={isLoadingJobs}
                    sx={{ 
                      borderRadius: 2.5,
                      '& .MuiSelect-select': { display: 'flex', alignItems: 'center', gap: 1 }
                    }}
                    renderValue={(value) => {
                      const job = jobs.find(j => j.id === value);
                      return (
                        <>
                          <WorkIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                          {job ? job.title : value}
                        </>
                      );
                    }}
                  >
                    {isLoadingJobs ? (
                      <MenuItem disabled>
                        <CircularProgress size={20} sx={{ mr: 1 }} /> Đang tải...
                      </MenuItem>
                    ) : jobs.length > 0 ? (
                      jobs.map((job) => (
                        <MenuItem key={job.id} value={job.id} sx={{ py: 1.5, borderRadius: 1.5, mx: 1, mb: 0.5 }}>
                          <WorkIcon sx={{ fontSize: 18, mr: 1.5, color: 'text.disabled' }} />
                          <Typography variant="body2" fontWeight={500}>{job.title}</Typography>
                        </MenuItem>
                      ))
                    ) : (
                      <MenuItem disabled>Không có tin tuyển dụng nào</MenuItem>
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
                  label="Yêu cầu ứng viên"
                  placeholder="VD: Senior Frontend Developer thạo React, có kinh nghiệm FinTech..."
                  multiline
                  rows={4}
                  variant="outlined"
                  sx={{ 
                    '& .MuiOutlinedInput-root': { borderRadius: 2.5 }
                  }}
                />
              )}
            />
          )}
        </Box>

        <Button
          type="submit"
          variant="contained"
          size="large"
          startIcon={isLoading ? <CircularProgress size={20} color="inherit" /> : <SearchIcon />}
          disabled={isLoading}
          fullWidth
          sx={{ 
            height: 52, 
            borderRadius: 3,
            fontSize: '1rem',
            fontWeight: 700,
            textTransform: 'none',
            boxShadow: `0 8px 16px ${alpha(theme.palette.primary.main, 0.25)}`,
            '&:hover': {
              boxShadow: `0 12px 20px ${alpha(theme.palette.primary.main, 0.35)}`,
              transform: 'translateY(-2px)'
            },
            transition: 'all 0.2s ease-in-out'
          }}
        >
          {isLoading ? 'Đang phân tích...' : 'Bắt đầu tìm kiếm AI'}
        </Button>

        <Typography variant="caption" color="text.disabled" sx={{ textAlign: 'center', display: 'block', px: 2 }}>
          Hệ thống AI sẽ tự động phân tích kỹ năng và kinh nghiệm để đề xuất ứng viên phù hợp nhất.
        </Typography>
      </Stack>
    </Box>
  );
};
