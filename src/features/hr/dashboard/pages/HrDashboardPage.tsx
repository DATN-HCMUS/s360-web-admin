import { useMemo } from 'react';
import Grid from '@mui/material/Grid';
import { Button } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  Add,
  Block,
  CheckCircle,
  EmojiEvents,
  Groups,
  HourglassEmpty,
  Visibility,
  WorkOutline
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useJobs, useJobStatusCounts } from 'features/hr/jobs';
import { parseApiError } from 'shared/api/error';
import { DataErrorState } from 'shared/ui/components/DataStates';
import PageShell from 'shared/ui/components/PageShell';
import { AiBackfillWidget } from '../components';
import DashboardStatCard from '../components/DashboardStatCard';
import JobStatusBreakdown from '../components/JobStatusBreakdown';
import RecentJobsPanel from '../components/RecentJobsPanel';
import MarketInsightPanel from '../components/MarketInsightPanel';
import TopViewedJobsPanel, { type TopViewedJobItem } from '../components/TopViewedJobsPanel';
import { TOP_VIEWED_JOBS_MOCK } from '../model/dashboardConstants';

const HrDashboardPage = () => {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const navigate = useNavigate();

  const statusStyles = useMemo(() => ({
    active:  { color: theme.palette.success.main,   bgColor: alpha(theme.palette.success.main, 0.14) },
    pending: { color: theme.palette.warning.main,   bgColor: alpha(theme.palette.warning.main, 0.14) },
    expired: { color: theme.palette.error.main,     bgColor: alpha(theme.palette.error.main, 0.14) },
    draft:   { color: theme.palette.text.secondary, bgColor: alpha(theme.palette.text.secondary, 0.12) },
    all:     { color: theme.palette.primary.main,   bgColor: alpha(theme.palette.primary.main, 0.14) }
  }), [theme]);

  const { data: statusCounts, isLoading: isLoadingCounts, isError: isStatusCountsError, error: statusCountsError, refetch: refetchStatusCounts } = useJobStatusCounts();
  const { data: recentJobsData, isLoading: isLoadingRecent, isError: isRecentJobsError, error: recentJobsError, refetch: refetchRecentJobs } = useJobs({ page: 1, limit: 6 });
  const {
    data: topViewedJobsData,
    isLoading: isLoadingTopViews,
    isError: isTopViewsError,
    error: topViewsError,
    refetch: refetchTopViews
  } = useJobs({ page: 1, limit: 50, sortBy: 'apply_count', sortOrder: 'desc' });

  const recentJobs = recentJobsData?.jobs ?? [];
  const realTopViewedJobs = useMemo<TopViewedJobItem[]>(
    () =>
      [...(topViewedJobsData?.jobs ?? [])]
        .sort((a, b) => {
          const aViews = a.viewCount && a.viewCount > 0 ? a.viewCount : (a.applyCount ?? 0) * 12;
          const bViews = b.viewCount && b.viewCount > 0 ? b.viewCount : (b.applyCount ?? 0) * 12;
          return bViews - aViews;
        })
        .map((job) => ({
          id: job.id,
          title: job.title,
          views: job.viewCount && job.viewCount > 0 ? job.viewCount : (job.applyCount ?? 0) * 12
        }))
        .slice(0, 10),
    [topViewedJobsData]
  );

  const useMockTopViews = realTopViewedJobs.length === 0;
  const topViewedJobs = useMemo<TopViewedJobItem[]>(
    () => (useMockTopViews ? TOP_VIEWED_JOBS_MOCK.map((item) => ({ ...item, isMock: true })) : realTopViewedJobs),
    [realTopViewedJobs, useMockTopViews]
  );
  const dateLocale = i18n.language.startsWith('en') ? 'en-US' : 'vi-VN';
  const today = new Date().toLocaleDateString(dateLocale, { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });

  const totalApplications = useMemo(
    () => recentJobs.reduce((sum, job) => sum + (job.applyCount ?? 0), 0),
    [recentJobs]
  );

  const totalJobViews = useMemo(
    () => recentJobs.reduce((sum, job) => sum + (job.viewCount && job.viewCount > 0 ? job.viewCount : (job.applyCount ?? 0) * 12), 0),
    [recentJobs]
  );

  const companyFollowers = useMemo(
    () => Math.max(...recentJobs.map((job) => job.company?.followerCount ?? 0), 0),
    [recentJobs]
  );

  const rankingScore = useMemo(() => {
    const engagementScore = totalApplications + totalJobViews * 0.1 + companyFollowers * 0.05;
    return Math.max(1, Math.min(100, Math.round(40 + engagementScore / 60)));
  }, [totalApplications, totalJobViews, companyFollowers]);

  const metricStyles = useMemo(() => ({
    views: { color: theme.palette.info.main, bgColor: alpha(theme.palette.info.main, 0.14) },
    ranking: { color: theme.palette.secondary.main, bgColor: alpha(theme.palette.secondary.main, 0.14) },
    followers: { color: theme.palette.warning.main, bgColor: alpha(theme.palette.warning.main, 0.14) }
  }), [theme]);

  const isKpiLoading = isLoadingCounts || isLoadingRecent;

  const statCards = [
    { icon: <CheckCircle sx={{ fontSize: 22 }} />, label: t('hr.dashboard.statActiveLabel', 'Đang hoạt động'), value: statusCounts?.active ?? 0, color: statusStyles.active.color, bgColor: statusStyles.active.bgColor, subtitle: t('hr.dashboard.statActiveSubtitle', 'Tin tuyển dụng đang chạy') },
    { icon: <HourglassEmpty sx={{ fontSize: 22 }} />, label: t('hr.dashboard.statPendingLabel', 'Chờ duyệt'), value: statusCounts?.pending ?? 0, color: statusStyles.pending.color, bgColor: statusStyles.pending.bgColor, subtitle: t('hr.dashboard.statPendingSubtitle', 'Cần xem xét phê duyệt') },
    { icon: <WorkOutline sx={{ fontSize: 22 }} />, label: t('hr.dashboard.statAllLabel', 'Tổng tin đăng'), value: statusCounts?.all ?? 0, color: statusStyles.all.color, bgColor: statusStyles.all.bgColor, subtitle: t('hr.dashboard.statAllSubtitle', 'Tất cả tin tuyển dụng') },
    { icon: <Block sx={{ fontSize: 22 }} />, label: t('hr.dashboard.statExpiredLabel', 'Đã hết hạn'), value: statusCounts?.expired ?? 0, color: statusStyles.expired.color, bgColor: statusStyles.expired.bgColor, subtitle: t('hr.dashboard.statExpiredSubtitle', 'Tin tuyển dụng hết hạn') },
    { icon: <Visibility sx={{ fontSize: 22 }} />, label: t('hr.dashboard.statViewsLabel', 'Lượt xem jobs'), value: totalJobViews, color: metricStyles.views.color, bgColor: metricStyles.views.bgColor, subtitle: t('hr.dashboard.statViewsSubtitle', 'Tổng lượt xem các tin gần đây') },
    { icon: <Groups sx={{ fontSize: 22 }} />, label: t('hr.dashboard.statFollowersLabel', 'Followers công ty'), value: companyFollowers, color: metricStyles.followers.color, bgColor: metricStyles.followers.bgColor, subtitle: t('hr.dashboard.statFollowersSubtitle', 'Lượng follower thương hiệu nhà tuyển dụng') }
  ];

  return (
    <PageShell eyebrow={t('hr.dashboard.eyebrow', 'HR')} title={t('hr.dashboard.title', 'Tổng quan tuyển dụng')} subtitle={today} actions={<Button variant="contained" startIcon={<Add />} onClick={() => navigate('/hr/jobs')}>{t('hr.dashboard.createJob', 'Đăng tin mới')}</Button>}>
      {isStatusCountsError ? (
        <DataErrorState
          message={parseApiError(statusCountsError, t('hr.dashboard.errorLoadStats', 'Không thể tải số liệu tuyển dụng.')).message}
          action={<Button color="inherit" size="small" onClick={() => refetchStatusCounts()}>{t('hr.dashboard.retry', 'Thử lại')}</Button>}
          sx={{ p: 0, mb: 4 }}
        />
      ) : (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {statCards.map((stat) => (
            <Grid key={stat.label} size={{ xs: 12, sm: 6, lg: 4, xl: 3 }}>
              <DashboardStatCard {...stat} isLoading={isKpiLoading} />
            </Grid>
          ))}
        </Grid>
      )}
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 5 }}>
          <JobStatusBreakdown statusCounts={statusCounts} isLoading={isLoadingCounts} isError={isStatusCountsError} error={statusCountsError} onRefetch={refetchStatusCounts} />
        </Grid>
        <Grid size={{ xs: 12, md: 7 }}>
          <RecentJobsPanel jobs={recentJobs} isLoading={isLoadingRecent} isError={isRecentJobsError} error={recentJobsError} onRefetch={refetchRecentJobs} statusStyles={statusStyles} />
        </Grid>
      </Grid>
      <MarketInsightPanel />
      <TopViewedJobsPanel
        jobs={topViewedJobs}
        isLoading={isLoadingTopViews}
        isError={isTopViewsError && !useMockTopViews}
        error={topViewsError}
        onRefetch={refetchTopViews}
        isMockData={useMockTopViews}
      />
      <AiBackfillWidget />
    </PageShell>
  );
};

export default HrDashboardPage;
