import { Box, Paper, Skeleton, Stack } from '@mui/material';

const CandidateSkeleton = () => (
  <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2 }}>
    <Stack direction="row" spacing={2}>
      <Skeleton variant="circular" width={52} height={52} />
      <Box sx={{ flex: 1 }}>
        <Skeleton width="40%" height={24} />
        <Skeleton width="60%" height={18} sx={{ mt: 0.5 }} />
        <Skeleton width="80%" height={18} sx={{ mt: 1 }} />
      </Box>
    </Stack>
  </Paper>
);

export default CandidateSkeleton;
