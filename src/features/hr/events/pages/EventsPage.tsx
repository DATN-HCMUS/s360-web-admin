import { Typography, Paper } from '@mui/material';
import { Event } from '@mui/icons-material';
import PageShell from 'shared/ui/components/PageShell';

const EventsPage = () => {
  return (
    <PageShell
      eyebrow="Vận hành tuyển dụng"
      title="Sự kiện"
      subtitle="Quản lý các sự kiện tuyển dụng, ngày hội việc làm và workshop."
    >
      <Paper sx={{ p: 6, borderRadius: 3, textAlign: 'center' }}>
        <Event sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
        <Typography variant="h5">Quản lý Sự kiện</Typography>
      </Paper>
    </PageShell>
  );
};

export default EventsPage;
