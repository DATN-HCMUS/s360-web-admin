import { Typography, Card, CardContent, Stack, Divider, Box } from '@mui/material';
import Grid from '@mui/material/Grid';
import SectionCard from 'shared/ui/components/SectionCard';
import PageShell from 'shared/ui/components/PageShell';
import { gridSpacing } from 'shared/constants';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingActionsIcon from '@mui/icons-material/PendingActions';

export default function ModDashboardPage() {
  return (
    <PageShell eyebrow="Kiểm duyệt" title="Tổng quan kiểm duyệt">
      <Grid container spacing={gridSpacing}>
      <Grid size={{ xs: 12, sm: 4 }}>
        <Card sx={{ bgcolor: 'warning.light' }}>
          <CardContent>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography variant="h4">12</Typography>
                <Typography variant="subtitle2">Chờ duyệt</Typography>
              </Box>
              <PendingActionsIcon fontSize="large" color="warning" />
            </Stack>
          </CardContent>
        </Card>
      </Grid>
      <Grid size={{ xs: 12, sm: 4 }}>
        <Card sx={{ bgcolor: 'error.light', color: 'error.dark' }}>
          <CardContent>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography variant="h4">5</Typography>
                <Typography variant="subtitle2">Báo cáo</Typography>
              </Box>
              <WarningAmberIcon fontSize="large" color="inherit" />
            </Stack>
          </CardContent>
        </Card>
      </Grid>
      <Grid size={{ xs: 12, sm: 4 }}>
        <Card sx={{ bgcolor: 'success.light', color: 'success.dark' }}>
          <CardContent>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography variant="h4">128</Typography>
                <Typography variant="subtitle2">Xử lý hôm nay</Typography>
              </Box>
              <CheckCircleIcon fontSize="large" color="inherit" />
            </Stack>
          </CardContent>
        </Card>
      </Grid>

      {/* Recent Activity */}
      <Grid size={12}>
        <SectionCard title="Hoạt động gần đây">
          <Stack spacing={2}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="body1">
                User <strong>@spammer123</strong> banned for 7 days.
              </Typography>
              <Typography variant="caption" color="textSecondary">
                2 mins ago
              </Typography>
            </Stack>
            <Divider />
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="body1">Post #4928 approved.</Typography>
              <Typography variant="caption" color="textSecondary">
                15 mins ago
              </Typography>
            </Stack>
            <Divider />
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="body1">Comment deleted in thread "General Discussion".</Typography>
              <Typography variant="caption" color="textSecondary">
                1 hour ago
              </Typography>
            </Stack>
          </Stack>
        </SectionCard>
      </Grid>
    </Grid>
    </PageShell>
  );
}
