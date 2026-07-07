import TotalGrowthBarChart from 'components/charts/TotalGrowthBarChart';
import TotalOrderLineChartCard from 'components/charts/TotalOrderLineChartCard';
import Grid from '@mui/material/Grid';
import { gridSpacing } from 'shared/constants';
import PageShell from 'shared/ui/components/PageShell';
import { useTranslation } from 'react-i18next';

export default function AnalyticsPage() {
  const { t } = useTranslation();
  return (
    <PageShell eyebrow={t('manager.analytics.eyebrow')} title="Phân tích & Báo cáo" subtitle="Thống kê và phân tích hiệu suất dự án.">
      <Grid container spacing={gridSpacing}>
        <Grid size={{ xs: 12, md: 8 }}>
          <TotalGrowthBarChart isLoading={false} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TotalOrderLineChartCard isLoading={false} />
        </Grid>
      </Grid>
    </PageShell>
  );
}
