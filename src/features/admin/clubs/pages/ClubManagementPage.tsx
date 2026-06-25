import { useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  Card,
  CardActionArea,
  Chip,
  CircularProgress,
  Divider,
  Menu,
  MenuItem,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  Typography
} from '@mui/material';
import { Add, EditNote, EmojiEvents, ExpandMore, HowToReg, Newspaper, People, Settings } from '@mui/icons-material';
import { alpha, useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';
import type { AdminClub } from '../model/types';
import { useClubDashboard, useManagedClubs, useMemberRequests } from '../index';
import PostsReviewPage from 'features/admin/posts/pages/PostsReviewPage';
import CompetitionsPage from 'features/admin/competitions/pages/CompetitionsPage';
import CreateClubDialog from './CreateClubDialog';
import MemberRequestsPage from './MemberRequestsPage';
import ClubFormPage from './ClubFormPage';
import ClubSettingsPage from './ClubSettingsPage';

// ── Stat card ─────────────────────────────────────────────────────────────
type StatCardColor = 'primary' | 'secondary' | 'success' | 'warning';

interface StatCardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: StatCardColor;
}

const StatCard = ({ label, value, icon, color }: StatCardProps) => {
  const colorMap: Record<StatCardColor, string> = {
    primary: useTheme().palette.primary.main,
    secondary: useTheme().palette.secondary.main,
    success: useTheme().palette.success.main,
    warning: useTheme().palette.warning.main
  };

  return (
    <Box
      sx={{
        flex: 1,
        minWidth: 130,
        p: 2.5,
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper'
      }}
    >
      <Box
        sx={{
          width: 38,
          height: 38,
          borderRadius: 2,
          bgcolor: alpha(colorMap[color], 0.12),
          color: colorMap[color],
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mb: 1.5,
          '& svg': { fontSize: '1.2rem' }
        }}
      >
        {icon}
      </Box>
      <Typography variant="h4" fontWeight={800} sx={{ lineHeight: 1 }}>
        {value}
      </Typography>
      <Typography variant="caption" color="text.secondary" fontWeight={500} sx={{ mt: 0.5, display: 'block' }}>
        {label}
      </Typography>
    </Box>
  );
};

const TAB_ICONS = [
  <People fontSize="small" />,
  <People fontSize="small" />,
  <Newspaper fontSize="small" />,
  <EmojiEvents fontSize="small" />,
  <HowToReg fontSize="small" />,
  <EditNote fontSize="small" />,
  <Settings fontSize="small" />
];

const formatDate = (v: string) => new Date(v).toLocaleDateString('vi-VN');

// ── Club switcher button ───────────────────────────────────────────────────
function ClubSwitcher({ clubs, activeId, onChange }: { clubs: AdminClub[]; activeId: string; onChange: (id: string) => void }) {
  const { t } = useTranslation();
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);
  if (clubs.length <= 1) return null;

  const active = clubs.find((c) => c.id === activeId);

  return (
    <>
      <Button
        variant="outlined"
        size="small"
        endIcon={<ExpandMore />}
        onClick={(e) => setAnchor(e.currentTarget)}
        sx={{
          borderRadius: 2,
          textTransform: 'none',
          fontWeight: 600,
          color: 'text.primary',
          borderColor: 'divider',
          bgcolor: 'background.paper',
          '&:hover': { borderColor: 'primary.main', bgcolor: 'action.hover' },
          gap: 1
        }}
      >
        <Avatar src={active?.logoUrl ?? undefined} sx={{ width: 22, height: 22, fontSize: '0.7rem', borderRadius: 1 }}>
          {active?.name.charAt(0)}
        </Avatar>
        {active?.name}
      </Button>

      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        PaperProps={{ sx: { borderRadius: 3, minWidth: 260, mt: 0.5, boxShadow: 4 } }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <Box sx={{ px: 2, py: 1.5 }}>
          <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            {t('clubManager.management.clubSwitcher')}
          </Typography>
        </Box>
        <Divider />
        {clubs.map((club) => (
          <MenuItem
            key={club.id}
            selected={club.id === activeId}
            onClick={() => {
              onChange(club.id);
              setAnchor(null);
            }}
            sx={{ py: 1.5, gap: 1.5, '&.Mui-selected': { bgcolor: 'primary.50' } }}
          >
            <Avatar src={club.logoUrl ?? undefined} sx={{ width: 36, height: 36, borderRadius: 2, fontSize: '0.9rem' }}>
              {club.name.charAt(0)}
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="body2" fontWeight={600} noWrap>
                {club.name}
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap display="block">
                {club.organizationName ?? '—'}
              </Typography>
            </Box>
            {club.pendingRequestCount > 0 && (
              <Chip label={club.pendingRequestCount} size="small" color="warning" sx={{ height: 20, fontSize: '0.7rem', minWidth: 24 }} />
            )}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}

// ── Club members tab ───────────────────────────────────────────────────────
function ClubMembersTab({ clubId, club }: { clubId: string; club: AdminClub }) {
  const { t } = useTranslation();
  const { data: result, isLoading } = useMemberRequests(clubId, { status: 'approved' });

  // Deduplicate: keep only the most-recent approved request per user
  const members = Object.values(
    (result?.data ?? []).reduce<Record<string, (typeof result.data)[0]>>((acc, req) => {
      const existing = acc[req.user.id];
      if (!existing || req.submittedAt > existing.submittedAt) {
        acc[req.user.id] = req;
      }
      return acc;
    }, {})
  );

  if (isLoading) {
    return (
      <Stack alignItems="center" sx={{ py: 6 }}>
        <CircularProgress />
      </Stack>
    );
  }

  if (members.length === 0) {
    return (
      <Stack alignItems="center" spacing={1.5} sx={{ py: 8 }}>
        <Box
          sx={(theme) => ({
            width: 60,
            height: 60,
            borderRadius: 3,
            bgcolor: alpha(theme.palette.primary.main, 0.1),
            color: 'primary.main',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          })}
        >
          <People sx={{ fontSize: 28 }} />
        </Box>
        <Typography variant="subtitle1" fontWeight={700}>
          {t('clubManager.management.members.emptyTitle')}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t('clubManager.management.members.emptySubtitle')}
        </Typography>
      </Stack>
    );
  }

  return (
    <Stack spacing={2}>
      <Box>
        <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1.5 }}>
          {t('clubManager.management.members.managementSection')}
        </Typography>
        <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3, p: 2 }}>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Avatar src={club.logoUrl ?? undefined} sx={{ width: 40, height: 40, fontSize: '1rem', borderRadius: 1.5 }}>
              {club.name.charAt(0)}
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="body2" fontWeight={700}>
                {t('clubManager.management.members.adminLabel')}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {club.contactEmail || club.organizationName || t('clubManager.management.members.managingLabel')}
              </Typography>
            </Box>
            <Chip label="Admin" size="small" color="primary" variant="outlined" sx={{ ml: 'auto' }} />
          </Stack>
        </Box>
      </Box>

      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Typography variant="subtitle1" fontWeight={700}>
          {t('clubManager.management.members.memberCount', { count: members.length })}
        </Typography>
      </Stack>

      <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3, overflow: 'hidden' }}>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.50' }}>
              <TableCell sx={{ fontWeight: 700, py: 1.5 }}>{t('clubManager.management.members.colMember')}</TableCell>
              <TableCell sx={{ fontWeight: 700, py: 1.5 }}>{t('clubManager.management.members.colEmail')}</TableCell>
              <TableCell sx={{ fontWeight: 700, py: 1.5 }}>{t('clubManager.management.members.colUniversity')}</TableCell>
              <TableCell sx={{ fontWeight: 700, py: 1.5 }}>{t('clubManager.management.members.colJoinDate')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {members.map((req) => (
              <TableRow key={req.id} sx={{ '&:last-child td': { border: 0 }, '&:hover': { bgcolor: 'action.hover' } }}>
                <TableCell>
                  <Stack direction="row" alignItems="center" spacing={1.5}>
                    <Avatar src={req.user.avatarUrl ?? undefined} sx={{ width: 34, height: 34, fontSize: '0.85rem', borderRadius: 1.5 }}>
                      {req.user.fullName.charAt(0)}
                    </Avatar>
                    <Typography variant="body2" fontWeight={600}>
                      {req.user.fullName}
                    </Typography>
                  </Stack>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" color="text.secondary">
                    {req.user.email}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" color="text.secondary">
                    {req.user.university ?? '—'}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" color="text.secondary">
                    {new Date(req.submittedAt).toLocaleDateString('vi-VN')}
                  </Typography>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>
    </Stack>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────
export default function ClubManagementPage() {
  const { t } = useTranslation();
  const { data: clubs = [], isLoading: clubsLoading } = useManagedClubs();

  const [selectedClubId, setSelectedClubId] = useState('');
  const [tab, setTab] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);

  const TABS = [
    { label: t('clubManager.management.tabs.overview'), icon: TAB_ICONS[0] },
    { label: t('clubManager.management.tabs.members'), icon: TAB_ICONS[1] },
    { label: t('clubManager.management.tabs.posts'), icon: TAB_ICONS[2] },
    { label: t('clubManager.management.tabs.competitions'), icon: TAB_ICONS[3] },
    { label: t('clubManager.management.tabs.requests'), icon: TAB_ICONS[4] },
    { label: t('clubManager.management.tabs.form'), icon: TAB_ICONS[5] },
    { label: t('clubManager.management.tabs.settings'), icon: TAB_ICONS[6] }
  ];

  const activeClubId = selectedClubId || clubs[0]?.id || '';
  const { data: dashboard, isLoading: dashLoading } = useClubDashboard(activeClubId);
  const isLoading = clubsLoading || dashLoading;

  // ── Empty state ───────────────────────────────────────────────────────────
  if (!clubsLoading && clubs.length === 0) {
    return (
      <Stack spacing={3} sx={{ pt: 2 }}>
        <PageHeader onCreateClick={() => setCreateOpen(true)} />
        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <Stack alignItems="center" spacing={2.5} sx={{ py: 10 }}>
            <Box
              sx={(theme) => ({
                width: 72,
                height: 72,
                borderRadius: 4,
                bgcolor: alpha(theme.palette.primary.main, 0.1),
                color: 'primary.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              })}
            >
              <People sx={{ fontSize: 36 }} />
            </Box>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" fontWeight={700}>
                {t('clubManager.management.noClubsTitle')}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                {t('clubManager.management.noClubsSubtitle')}
              </Typography>
            </Box>
            <Button variant="contained" startIcon={<Add />} size="large" onClick={() => setCreateOpen(true)}>
              {t('clubManager.management.createFirst')}
            </Button>
          </Stack>
        </Card>
        <CreateClubDialog open={createOpen} onClose={() => setCreateOpen(false)} />
      </Stack>
    );
  }

  return (
    <Stack spacing={0} sx={{ pt: 2 }}>
      {/* ── Page header ── */}
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={2} sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h3" fontWeight={800}>
            {t('clubManager.management.title')}
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.25 }}>
            {t('clubManager.management.subtitle')}
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setCreateOpen(true)}
          sx={{ borderRadius: 2.5, textTransform: 'none', fontWeight: 600, whiteSpace: 'nowrap' }}
        >
          {t('clubManager.management.createNew')}
        </Button>
      </Stack>

      {/* ── Loading ── */}
      {isLoading && (
        <Stack alignItems="center" sx={{ py: 8 }}>
          <CircularProgress />
        </Stack>
      )}

      {/* ── Club content ── */}
      {!isLoading && dashboard && (
        <Box
          sx={{
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 4,
            overflow: 'hidden',
            bgcolor: 'background.paper'
          }}
        >
          {/* ── Club identity header ── */}
          <Box
            sx={{
              px: 3,
              pt: 3,
              pb: 2.5,
              background: (theme) =>
                `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.06)} 0%, ${alpha(theme.palette.secondary.main, 0.04)} 100%)`,
              borderBottom: '1px solid',
              borderColor: 'divider'
            }}
          >
            <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={2}>
              {/* Club info */}
              <Stack direction="row" alignItems="center" spacing={2}>
                <Avatar
                  src={dashboard.club.logoUrl ?? undefined}
                  sx={{
                    width: 56,
                    height: 56,
                    borderRadius: 2.5,
                    fontSize: '1.3rem',
                    fontWeight: 700,
                    border: '2px solid',
                    borderColor: 'divider'
                  }}
                >
                  {dashboard.club.name.charAt(0)}
                </Avatar>
                <Box>
                  <Typography variant="h5" fontWeight={800} sx={{ lineHeight: 1.2 }}>
                    {dashboard.club.name}
                  </Typography>
                  <Stack direction="row" spacing={0.75} sx={{ mt: 0.75 }} flexWrap="wrap" useFlexGap>
                    <Chip
                      size="small"
                      label={t(`clubManager.management.privacy.${dashboard.club.privacyMode}`)}
                      variant="outlined"
                      sx={{ height: 22, fontSize: '0.7rem' }}
                    />
                    {dashboard.club.organizationName && (
                      <Chip
                        size="small"
                        label={dashboard.club.organizationName}
                        variant="outlined"
                        color="primary"
                        sx={{ height: 22, fontSize: '0.7rem' }}
                      />
                    )}
                    {dashboard.club.tags?.map((tag) => (
                      <Chip key={tag} size="small" label={tag} sx={{ height: 22, fontSize: '0.7rem', textTransform: 'capitalize' }} />
                    ))}
                  </Stack>
                </Box>
              </Stack>

              {/* Club switcher */}
              <ClubSwitcher
                clubs={clubs}
                activeId={activeClubId}
                onChange={(id) => {
                  setSelectedClubId(id);
                  setTab(0);
                }}
              />
            </Stack>

            {/* Stats row */}
            <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', mt: 2.5 }}>
              <StatCard
                label={t('clubManager.management.tabs.members')}
                value={dashboard.stats.totalMembers}
                icon={<People />}
                color="primary"
              />
              <StatCard
                label={t('clubManager.management.tabs.requests')}
                value={dashboard.stats.pendingRequests}
                icon={<HowToReg />}
                color="warning"
              />
              <StatCard
                label={t('clubManager.management.tabs.posts')}
                value={dashboard.stats.totalPosts}
                icon={<Newspaper />}
                color="secondary"
              />
              <StatCard
                label={t('clubManager.management.tabs.competitions')}
                value={dashboard.stats.totalEvents}
                icon={<EmojiEvents />}
                color="success"
              />
            </Box>
          </Box>

          {/* ── Tab bar ── */}
          <Box sx={{ borderBottom: '1px solid', borderColor: 'divider', px: 1 }}>
            <Tabs
              value={tab}
              onChange={(_, v) => setTab(v)}
              sx={{ minHeight: 48 }}
              TabIndicatorProps={{ style: { height: 3, borderRadius: '3px 3px 0 0' } }}
            >
              {TABS.map((tabItem, i) => (
                <Tab
                  key={i}
                  icon={tabItem.icon}
                  iconPosition="start"
                  label={tabItem.label}
                  sx={{
                    minHeight: 48,
                    textTransform: 'none',
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    gap: 0.5,
                    px: 2
                  }}
                />
              ))}
            </Tabs>
          </Box>

          {/* ── Tab content ── */}
          <Box sx={{ p: { xs: 2, sm: 3 } }}>
            {/* Tab 0: Overview */}
            {tab === 0 && (
              <Stack spacing={3}>
                {/* Quick actions */}
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(3, 1fr)', md: 'repeat(6, 1fr)' }, gap: 1.5 }}>
                  {[
                    {
                      label: t('clubManager.management.quickActions.reviewApplications'),
                      desc:
                        dashboard.stats.pendingRequests > 0
                          ? t('clubManager.management.quickActions.reviewApplicationsPendingDesc', {
                              count: dashboard.stats.pendingRequests
                            })
                          : t('clubManager.management.quickActions.reviewApplicationsNoneDesc'),
                      icon: <HowToReg />,
                      tabIdx: 4,
                      color: 'warning' as const,
                      badge: dashboard.stats.pendingRequests
                    },
                    {
                      label: t('clubManager.management.quickActions.reviewPosts'),
                      desc: t('clubManager.management.quickActions.reviewPostsDesc', { count: dashboard.stats.totalPosts }),
                      icon: <Newspaper />,
                      tabIdx: 2,
                      color: 'secondary' as const,
                      badge: 0
                    },
                    {
                      label: t('clubManager.management.quickActions.manageCompetitions'),
                      desc: t('clubManager.management.quickActions.manageCompetitionsDesc', { count: dashboard.stats.totalEvents }),
                      icon: <EmojiEvents />,
                      tabIdx: 3,
                      color: 'success' as const,
                      badge: 0
                    },
                    {
                      label: t('clubManager.management.quickActions.editFormQuestions'),
                      desc: t('clubManager.management.quickActions.editFormQuestionsDesc'),
                      icon: <EditNote />,
                      tabIdx: 5,
                      color: 'secondary' as const,
                      badge: 0
                    },
                    {
                      label: t('clubManager.management.quickActions.membershipSettings'),
                      desc: t('clubManager.management.quickActions.membershipSettingsDesc'),
                      icon: <Settings />,
                      tabIdx: 6,
                      color: 'primary' as const,
                      badge: 0
                    }
                  ].map((action) => (
                    <CardActionArea
                      key={action.label}
                      onClick={() => setTab(action.tabIdx)}
                      sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider' }}
                    >
                      <Box sx={{ p: 2 }}>
                        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" sx={{ mb: 1.5 }}>
                          <Box
                            sx={(theme) => ({
                              width: 40,
                              height: 40,
                              borderRadius: 2,
                              bgcolor: alpha(theme.palette[action.color].main, 0.1),
                              color: `${action.color}.main`,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            })}
                          >
                            {action.icon}
                          </Box>
                          {action.badge > 0 && (
                            <Chip label={action.badge} size="small" color={action.color} sx={{ height: 20, fontSize: '0.7rem' }} />
                          )}
                        </Stack>
                        <Typography variant="body2" fontWeight={700}>
                          {action.label}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {action.desc}
                        </Typography>
                      </Box>
                    </CardActionArea>
                  ))}
                </Box>

                {/* Recent requests table */}
                {dashboard.recentRequests.length > 0 && (
                  <Box>
                    <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.5 }}>
                      <Typography variant="subtitle1" fontWeight={700}>
                        {t('clubManager.management.recentRequests.title')}
                      </Typography>
                      <Button size="small" sx={{ textTransform: 'none' }} onClick={() => setTab(4)}>
                        {t('clubManager.management.recentRequests.viewAll')}
                      </Button>
                    </Stack>
                    <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3, overflow: 'hidden' }}>
                      {dashboard.recentRequests.slice(0, 5).map((req, idx, arr) => (
                        <Box
                          key={req.id}
                          onClick={() => setTab(1)}
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 2,
                            px: 2.5,
                            py: 1.75,
                            cursor: 'pointer',
                            borderBottom: idx < arr.length - 1 ? '1px solid' : 'none',
                            borderColor: 'divider',
                            '&:hover': { bgcolor: 'action.hover' },
                            transition: 'background-color 0.15s'
                          }}
                        >
                          <Avatar
                            src={req.user.avatarUrl ?? undefined}
                            sx={{ width: 36, height: 36, fontSize: '0.85rem', borderRadius: 2 }}
                          >
                            {req.user.fullName.charAt(0)}
                          </Avatar>
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography variant="body2" fontWeight={600} noWrap>
                              {req.user.fullName}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" noWrap display="block">
                              {req.user.email}
                            </Typography>
                          </Box>
                          <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' } }}>
                            {formatDate(req.submittedAt)}
                          </Typography>
                          <Chip
                            size="small"
                            label={t(`clubManager.management.status.${req.status}`)}
                            color={req.status === 'approved' ? 'success' : req.status === 'rejected' ? 'error' : 'warning'}
                            sx={{ fontSize: '0.7rem' }}
                          />
                        </Box>
                      ))}
                    </Box>
                  </Box>
                )}
              </Stack>
            )}

            {/* Tab 1: Members */}
            {tab === 1 && <ClubMembersTab clubId={activeClubId} club={dashboard.club} />}

            {/* Tab 2: Posts */}
            {tab === 2 && <PostsReviewPage clubId={activeClubId} clubName={dashboard.club.name} />}

            {/* Tab 3: Competitions */}
            {tab === 3 && <CompetitionsPage clubId={activeClubId} />}

            {/* Tab 4: Member Requests */}
            {tab === 4 && <MemberRequestsPage clubId={activeClubId} />}

            {/* Tab 5: Form Builder */}
            {tab === 5 && <ClubFormPage clubId={activeClubId} />}

            {/* Tab 6: Settings */}
            {tab === 6 && <ClubSettingsPage clubId={activeClubId} />}
          </Box>
        </Box>
      )}

      <CreateClubDialog open={createOpen} onClose={() => setCreateOpen(false)} onCreated={() => setSelectedClubId('')} />
    </Stack>
  );
}

// ── Inline page header ─────────────────────────────────────────────────────
function PageHeader({ onCreateClick }: { onCreateClick: () => void }) {
  const { t } = useTranslation();
  return (
    <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={2}>
      <Box>
        <Typography variant="h3" fontWeight={800}>
          {t('clubManager.management.title')}
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 0.25 }}>
          {t('clubManager.management.subtitle')}
        </Typography>
      </Box>
      <Button
        variant="contained"
        startIcon={<Add />}
        onClick={onCreateClick}
        sx={{ borderRadius: 2.5, textTransform: 'none', fontWeight: 600, whiteSpace: 'nowrap' }}
      >
        {t('clubManager.management.createNew')}
      </Button>
    </Stack>
  );
}
