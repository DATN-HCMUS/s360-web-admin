import { Box } from '@mui/material';
import { alpha, type Theme } from '@mui/material/styles';
import { AttachMoney, CheckCircle, School, TrendingUp } from '@mui/icons-material';
import MetricCard from './MetricCard';
import { useTranslation } from 'react-i18next';

interface ScholarshipStatsOverviewProps {
  theme: Theme;
  statsData?: {
    totalActive?: number;
    totalApplications?: number;
    totalAwarded?: number;
    totalValue?: number;
  };
}

const ScholarshipStatsOverview = ({ theme, statsData }: ScholarshipStatsOverviewProps) => {
  const { t } = useTranslation();
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: '1fr',
          sm: 'repeat(2, minmax(0, 1fr))',
          xl: 'repeat(4, minmax(0, 1fr))'
        },
        gap: 2
      }}
    >
      <MetricCard
        icon={<TrendingUp sx={{ fontSize: 32 }} />}
        label={t('scholarships.openScholarships')}
        value={statsData?.totalActive || 0}
        color={theme.palette.warning.main}
        bgColor={alpha(theme.palette.warning.main, 0.1)}
      />
      <MetricCard
        icon={<School sx={{ fontSize: 32 }} />}
        label={t('scholarships.totalApplications')}
        value={statsData?.totalApplications || 0}
        color={theme.palette.info.main}
        bgColor={alpha(theme.palette.info.main, 0.1)}
      />
      <MetricCard
        icon={<CheckCircle sx={{ fontSize: 32 }} />}
        label={t('scholarships.awarded')}
        value={statsData?.totalAwarded || 0}
        color={theme.palette.success.main}
        bgColor={alpha(theme.palette.success.main, 0.1)}
      />
      <MetricCard
        icon={<AttachMoney sx={{ fontSize: 32 }} />}
        label={t('scholarships.totalValue')}
        value={`${((statsData?.totalValue || 0) / 1000000).toFixed(0)}M`}
        color={theme.palette.error.main}
        bgColor={alpha(theme.palette.error.main, 0.1)}
      />
    </Box>
  );
};

export default ScholarshipStatsOverview;
