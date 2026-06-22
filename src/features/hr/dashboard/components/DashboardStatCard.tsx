import { Box, Paper, Skeleton, Stack, Typography } from '@mui/material';

interface DashboardStatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
  bgColor: string;
  subtitle: string;
  isLoading?: boolean;
}

const DashboardStatCard = ({ icon, label, value, color, bgColor, subtitle, isLoading }: DashboardStatCardProps) => (
  <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', height: '100%' }}>
    {isLoading ? (
      <Stack spacing={1.5}>
        <Skeleton variant="rounded" width={48} height={48} sx={{ borderRadius: 2 }} />
        <Skeleton variant="text" width="40%" height={44} />
        <Skeleton variant="text" width="60%" height={20} />
        <Skeleton variant="text" width="70%" height={16} />
      </Stack>
    ) : (
      <Stack spacing={2}>
        <Stack sx={{ p: 1.25, borderRadius: 2.5, bgcolor: bgColor, color, display: 'inline-flex', width: 'fit-content' }}>{icon}</Stack>
        <Box>
          <Typography variant="h3" fontWeight={700} sx={{ mb: 0.25, lineHeight: 1.2 }}>
            {value.toLocaleString()}
          </Typography>
          <Typography variant="body2" fontWeight={600} sx={{ mb: 0.25 }}>
            {label}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {subtitle}
          </Typography>
        </Box>
      </Stack>
    )}
  </Paper>
);

export default DashboardStatCard;
