import { Box, Grid, Paper, Skeleton, Stack } from '@mui/material';

export default function JobDetailSkeleton() {
  return (
    <Box>
      <Skeleton variant="text" width={200} height={32} sx={{ mb: 3 }} />
      <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', mb: 3 }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <Skeleton variant="circular" width={64} height={64} />
          <Box sx={{ flex: 1 }}>
            <Skeleton variant="text" width="50%" height={32} />
            <Skeleton variant="text" width="30%" height={20} />
          </Box>
          <Skeleton variant="rounded" width={120} height={36} />
          <Skeleton variant="rounded" width={100} height={36} />
        </Stack>
      </Paper>
      <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', mb: 3 }}>
        <Stack spacing={2.5}>
          <Box>
            <Skeleton variant="text" width="28%" height={26} />
            <Skeleton variant="text" width="46%" height={18} />
          </Box>
          <Stack direction="row" spacing={1} flexWrap="wrap">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} variant="rounded" width={92} height={26} />
            ))}
          </Stack>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Paper elevation={0} sx={{ p: 2, borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Skeleton variant="rounded" width={40} height={40} sx={{ borderRadius: 2 }} />
                  <Box sx={{ flex: 1 }}>
                    <Skeleton variant="text" width="42%" height={18} />
                    <Skeleton variant="text" width="28%" height={28} />
                  </Box>
                </Stack>
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Paper elevation={0} sx={{ p: 2, borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Skeleton variant="rounded" width={40} height={40} sx={{ borderRadius: 2 }} />
                  <Box sx={{ flex: 1 }}>
                    <Skeleton variant="text" width="42%" height={18} />
                    <Skeleton variant="text" width="34%" height={24} />
                  </Box>
                </Stack>
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, lg: 6 }}>
              <Paper elevation={0} sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                <Stack spacing={1.5}>
                  <Stack direction="row" spacing={1.25} alignItems="center">
                    <Skeleton variant="rounded" width={36} height={36} sx={{ borderRadius: 2 }} />
                    <Box sx={{ flex: 1 }}>
                      <Skeleton variant="text" width="48%" height={24} />
                      <Skeleton variant="text" width="72%" height={16} />
                    </Box>
                  </Stack>
                  {[1, 2, 3, 4].map((line) => (
                    <Skeleton key={line} variant="text" width={line === 2 ? '70%' : '100%'} height={20} />
                  ))}
                </Stack>
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, lg: 6 }}>
              <Paper elevation={0} sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                <Stack spacing={1.5}>
                  <Stack direction="row" spacing={1.25} alignItems="center" justifyContent="space-between">
                    <Stack direction="row" spacing={1.25} alignItems="center">
                      <Skeleton variant="rounded" width={36} height={36} sx={{ borderRadius: 2 }} />
                      <Box sx={{ flex: 1 }}>
                        <Skeleton variant="text" width="48%" height={24} />
                        <Skeleton variant="text" width="72%" height={16} />
                      </Box>
                    </Stack>
                    <Skeleton variant="rounded" width={72} height={24} />
                  </Stack>
                  {[1, 2, 3, 4, 5].map((line) => (
                    <Skeleton key={line} variant="text" width={line === 3 ? '75%' : '100%'} height={20} />
                  ))}
                </Stack>
              </Paper>
            </Grid>
          </Grid>
        </Stack>
      </Paper>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Stack spacing={3}>
            {[1, 2].map((i) => (
              <Paper key={i} elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                <Skeleton variant="text" width="40%" height={28} sx={{ mb: 2 }} />
                <Skeleton variant="rectangular" height={120} sx={{ borderRadius: 1 }} />
              </Paper>
            ))}
          </Stack>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
            <Skeleton variant="text" width="60%" height={24} sx={{ mb: 2 }} />
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} variant="text" height={40} sx={{ mb: 1 }} />
            ))}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
