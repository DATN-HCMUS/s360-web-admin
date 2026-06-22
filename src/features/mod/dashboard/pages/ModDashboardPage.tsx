import { Typography, Card, CardContent, Stack, Divider, Box } from '@mui/material';
import Grid from '@mui/material/Grid';
import SectionCard from 'shared/ui/components/SectionCard';
import PageShell from 'shared/ui/components/PageShell';
import { gridSpacing } from 'shared/constants';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import { useTranslation } from 'react-i18next';

export default function ModDashboardPage() {
  const { t } = useTranslation();

  return (
    <PageShell eyebrow={t('mod.dashboard.eyebrow')} title={t('mod.dashboard.title')}>
      <Grid container spacing={gridSpacing}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card sx={{ bgcolor: 'warning.light' }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="h4">12</Typography>
                  <Typography variant="subtitle2">{t('mod.dashboard.pendingReview')}</Typography>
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
                  <Typography variant="subtitle2">{t('mod.dashboard.reports')}</Typography>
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
                  <Typography variant="subtitle2">{t('mod.dashboard.processedToday')}</Typography>
                </Box>
                <CheckCircleIcon fontSize="large" color="inherit" />
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Activity */}
        <Grid size={12}>
          <SectionCard title={t('mod.dashboard.recentActivity')}>
            <Stack spacing={2}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="body1" dangerouslySetInnerHTML={{ __html: t('mod.dashboard.activityBanned') }} />
                <Typography variant="caption" color="textSecondary">
                  {t('mod.dashboard.timeAgo.minutes', { count: 2 })}
                </Typography>
              </Stack>
              <Divider />
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="body1">{t('mod.dashboard.activityPostApproved')}</Typography>
                <Typography variant="caption" color="textSecondary">
                  {t('mod.dashboard.timeAgo.minutes', { count: 15 })}
                </Typography>
              </Stack>
              <Divider />
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="body1">{t('mod.dashboard.activityCommentDeleted')}</Typography>
                <Typography variant="caption" color="textSecondary">
                  {t('mod.dashboard.timeAgo.hours', { count: 1 })}
                </Typography>
              </Stack>
            </Stack>
          </SectionCard>
        </Grid>
      </Grid>
    </PageShell>
  );
}
