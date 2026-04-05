import { useState } from 'react';
import {
  Box,
  Stack,
  Typography,
  RadioGroup,
  FormControlLabel,
  Radio,
  TextField,
  InputAdornment,
  Button,
  CircularProgress,
  Alert
} from '@mui/material';
import { Search as SearchIcon } from '@mui/icons-material';
import { alpha } from '@mui/material/styles';
import type { SourcingSearchType, SourcingSearchResult } from '../model/types';
import { useSourcingSearch } from '../hooks/useSourcing';
import { useJobOptions } from '../hooks/useJobOptions';

interface SourcingSearchFormProps {
  onResult: (result: SourcingSearchResult) => void;
}

export const SourcingSearchForm = ({ onResult }: SourcingSearchFormProps) => {
  const [searchType, setSearchType] = useState<SourcingSearchType>('JOB_BASED');
  const [jobId, setJobId] = useState('');
  const [freeQuery, setFreeQuery] = useState('');

  const { mutate: search, isPending, error, reset } = useSourcingSearch();
  const { jobs, isLoading: loadingJobs } = useJobOptions();

  const canSubmit = searchType === 'JOB_BASED' ? Boolean(jobId) : Boolean(freeQuery.trim());

  const handleSearchTypeChange = (type: SourcingSearchType) => {
    setSearchType(type);
    reset(); // clear previous error
  };

  const handleSubmit = () => {
    search({ searchType, jobId: jobId || undefined, freeQuery: freeQuery.trim() || undefined }, { onSuccess: onResult });
  };

  return (
    <Box
      sx={{
        p: 2.5,
        borderRadius: 2.5,
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: (theme) => alpha(theme.palette.background.paper, 1)
      }}
    >
      <Typography variant="subtitle2" fontWeight={700} mb={1.5}>
        Tìm kiếm ứng viên
      </Typography>

      <RadioGroup row value={searchType} onChange={(e) => handleSearchTypeChange(e.target.value as SourcingSearchType)} sx={{ mb: 2 }}>
        <FormControlLabel
          value="JOB_BASED"
          control={<Radio size="small" />}
          label={<Typography variant="body2">Theo vị trí tuyển dụng</Typography>}
        />
        <FormControlLabel
          value="FREE_QUERY"
          control={<Radio size="small" />}
          label={<Typography variant="body2">Từ khóa tự do</Typography>}
        />
      </RadioGroup>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems="flex-start">
        {searchType === 'JOB_BASED' ? (
          <TextField
            select
            size="small"
            value={jobId}
            onChange={(e) => setJobId(e.target.value)}
            disabled={loadingJobs}
            SelectProps={{ native: true }}
            sx={{ flex: 1, minWidth: 260 }}
          >
            <option value="">-- Chọn vị trí tuyển dụng --</option>
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title}
              </option>
            ))}
          </TextField>
        ) : (
          <TextField
            size="small"
            placeholder="VD: React developer 3 năm kinh nghiệm..."
            value={freeQuery}
            onChange={(e) => setFreeQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && canSubmit && handleSubmit()}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ fontSize: 18, color: 'text.disabled' }} />
                </InputAdornment>
              )
            }}
            sx={{ flex: 1 }}
          />
        )}

        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={!canSubmit || isPending}
          startIcon={isPending ? <CircularProgress size={14} color="inherit" /> : <SearchIcon />}
          sx={{ height: 40, px: 2.5, flexShrink: 0 }}
        >
          {isPending ? 'Đang tìm...' : 'Tìm kiếm'}
        </Button>
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mt: 1.5, borderRadius: 1.5 }}>
          Tìm kiếm thất bại. Vui lòng thử lại.
        </Alert>
      )}
    </Box>
  );
};
