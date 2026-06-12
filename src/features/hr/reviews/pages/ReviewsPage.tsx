import { Typography, Paper } from '@mui/material';
import { RateReview } from '@mui/icons-material';
import PageShell from 'shared/ui/components/PageShell';
import { useTranslation } from 'react-i18next';

const ReviewsPage = () => {
  const { t } = useTranslation();
  return (
    <PageShell
      eyebrow={t("hr.interviews.eyebrow")}
      title={t("hr.sidebar.reviews")}
      subtitle={t("reviews.subtitle")}
    >
      <Paper sx={{ p: 6, borderRadius: 3, textAlign: 'center' }}>
        <RateReview sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
        <Typography variant="h5">Quản lý Đánh giá</Typography>
      </Paper>
    </PageShell>
  );
};

export default ReviewsPage;
