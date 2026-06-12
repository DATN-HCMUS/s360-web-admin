import { Typography, Paper } from '@mui/material';
import { Event } from '@mui/icons-material';
import PageShell from 'shared/ui/components/PageShell';
import { useTranslation } from 'react-i18next';

const EventsPage = () => {
  const { t } = useTranslation();
  return (
    <PageShell
      eyebrow={t("hr.interviews.eyebrow")}
      title={t("hr.sidebar.events")}
      subtitle={t("events.subtitle")}
    >
      <Paper sx={{ p: 6, borderRadius: 3, textAlign: 'center' }}>
        <Event sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
        <Typography variant="h5">Quản lý Sự kiện</Typography>
      </Paper>
    </PageShell>
  );
};

export default EventsPage;
