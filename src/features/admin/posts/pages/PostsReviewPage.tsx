import { useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  InputAdornment,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography
} from '@mui/material';
import { Add, Search, CheckCircleOutline, CancelOutlined, OpenInNew, ImageOutlined } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useClubManagerAreaPrefix } from 'shared/hooks/useClubManagerBasePath';
import { notifyError, notifySuccess } from 'utils/notification';
import { parseApiError } from 'shared/api/error';
import { usePosts, useApprovePost, useDeclinePost } from '../index';
import type { AdminPost, PostStatus } from '../model/types';
import DeclinePostDialog from './DeclinePostDialog';
import CreateEventPostDialog from './CreateEventPostDialog';

type TabStatus = 'all' | PostStatus;

const statusColor = (status: PostStatus) => {
  if (status === 'published') return 'success';
  if (status === 'declined') return 'error';
  return 'warning';
};

const formatDate = (value: string) => new Date(value).toLocaleDateString('vi-VN');
const isEventPost = (post: AdminPost) => post.tags.some((tag) => tag.toLowerCase() === 'event');

export default function PostsReviewPage({ clubId, clubName }: { clubId?: string; clubName?: string } = {}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const base = useClubManagerAreaPrefix();
  const [tab, setTab] = useState<TabStatus>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [declineTarget, setDeclineTarget] = useState<AdminPost | null>(null);
  const [createEventOpen, setCreateEventOpen] = useState(false);

  const STATUS_TABS: Array<{ key: TabStatus; label: string }> = [
    { key: 'all', label: t('posts.review.tabs.all') },
    { key: 'pending', label: t('posts.review.tabs.pending') },
    { key: 'published', label: t('posts.review.tabs.published') },
    { key: 'declined', label: t('posts.review.tabs.declined') }
  ];

  const baseFilters = { search: search.trim() || undefined, page, pageSize, ...(clubId && { clubId }) };
  const { data: pendingResult, isLoading: pendingLoading, isError: pendingError } = usePosts({ ...baseFilters, status: 'pending' });
  const { data: publishedResult, isLoading: publishedLoading, isError: publishedError } = usePosts({ ...baseFilters, status: 'published' });
  const { data: declinedResult, isLoading: declinedLoading, isError: declinedError } = usePosts({ ...baseFilters, status: 'declined' });

  const approveMutation = useApprovePost(clubId);
  const declineMutation = useDeclinePost(clubId);

  const counts = {
    pending: pendingResult?.total ?? 0,
    published: publishedResult?.total ?? 0,
    declined: declinedResult?.total ?? 0,
    get all() {
      return this.pending + this.published + this.declined;
    }
  };

  const activeResult =
    tab === 'pending' ? pendingResult : tab === 'published' ? publishedResult : tab === 'declined' ? declinedResult : null;

  const rows =
    tab === 'all'
      ? [...(pendingResult?.data ?? []), ...(publishedResult?.data ?? []), ...(declinedResult?.data ?? [])]
      : (activeResult?.data ?? []);

  const total = tab === 'all' ? counts.all : (activeResult?.total ?? 0);

  const isLoading =
    tab === 'all'
      ? pendingLoading || publishedLoading || declinedLoading
      : tab === 'pending'
        ? pendingLoading
        : tab === 'published'
          ? publishedLoading
          : declinedLoading;

  const isError =
    tab === 'all'
      ? pendingError || publishedError || declinedError
      : tab === 'pending'
        ? pendingError
        : tab === 'published'
          ? publishedError
          : declinedError;

  const handleApprove = async (post: AdminPost) => {
    try {
      await approveMutation.mutateAsync({ postId: post.id, clubId: post.clubId || clubId });
      notifySuccess(t('posts.review.success.approved', { title: post.title }));
    } catch (error) {
      notifyError(parseApiError(error, t('posts.review.errors.approveFailed')).message);
    }
  };

  const handleDeclineConfirm = async (reason: string) => {
    if (!declineTarget) return;
    try {
      await declineMutation.mutateAsync({ postId: declineTarget.id, reason, clubId: declineTarget.clubId || clubId });
      notifySuccess(t('posts.review.success.declined', { title: declineTarget.title }));
      setDeclineTarget(null);
    } catch (error) {
      notifyError(parseApiError(error, t('posts.review.errors.declineFailed')).message);
    }
  };

  return (
    <Stack spacing={3} sx={{ pt: 2 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" spacing={2}>
        <Box>
          <Typography variant="h3" fontWeight={700}>
            {t('posts.review.title')}
          </Typography>
          <Typography color="text.secondary">{clubId ? t('posts.review.subtitleClub') : t('posts.review.subtitleAdmin')}</Typography>
        </Box>
        {clubId && (
          <Button variant="contained" startIcon={<Add />} onClick={() => setCreateEventOpen(true)}>
            {t('posts.review.createEventBtn')}
          </Button>
        )}
      </Stack>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ md: 'center' }}>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {STATUS_TABS.map((tabItem) => (
            <Chip
              key={tabItem.key}
              label={`${tabItem.label} (${counts[tabItem.key]})`}
              clickable
              color={tab === tabItem.key ? 'primary' : 'default'}
              variant={tab === tabItem.key ? 'filled' : 'outlined'}
              onClick={() => {
                setTab(tabItem.key);
                setPage(0);
              }}
              sx={{ fontWeight: tab === tabItem.key ? 700 : 500 }}
            />
          ))}
        </Stack>
        <TextField
          size="small"
          placeholder={t('posts.review.search')}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(0);
          }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Search sx={{ color: 'text.secondary', fontSize: 18 }} />
                </InputAdornment>
              )
            }
          }}
          sx={{ minWidth: 280 }}
        />
      </Stack>

      {isLoading && (
        <Stack alignItems="center" sx={{ py: 6 }}>
          <CircularProgress />
        </Stack>
      )}

      {isError && <Alert severity="error">{t('posts.review.errors.loadFailed')}</Alert>}
      {!isLoading && rows.length === 0 && <Alert severity="info">{t('posts.review.empty')}</Alert>}

      {!isLoading && rows.length > 0 && (
        <Card variant="outlined" sx={{ borderRadius: 3 }}>
          <Box sx={{ overflowX: 'auto' }}>
            <Table>
              <TableHead>
                <TableRow
                  sx={{
                    '& th': {
                      fontWeight: 700,
                      fontSize: '0.75rem',
                      textTransform: 'uppercase',
                      color: 'text.secondary',
                      bgcolor: 'action.hover'
                    }
                  }}
                >
                  <TableCell>{t('posts.review.table.post')}</TableCell>
                  <TableCell>{t('posts.review.table.author')}</TableCell>
                  <TableCell>{t('posts.review.table.type')}</TableCell>
                  <TableCell>{t('posts.review.table.submitted')}</TableCell>
                  <TableCell>{t('posts.review.table.status')}</TableCell>
                  <TableCell align="right">{t('posts.review.table.actions')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((post) => (
                  <TableRow key={post.id} hover sx={{ '& td': { py: 1.5 } }}>
                    <TableCell sx={{ maxWidth: 300 }}>
                      <Stack direction="row" alignItems="center" spacing={1.5}>
                        {post.thumbnailUrl ? (
                          <Box
                            component="img"
                            src={post.thumbnailUrl}
                            alt=""
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).style.display = 'none';
                            }}
                            sx={{ width: 60, height: 40, objectFit: 'cover', borderRadius: 1, flexShrink: 0 }}
                          />
                        ) : (
                          <Box
                            sx={{
                              width: 60,
                              height: 40,
                              borderRadius: 1,
                              flexShrink: 0,
                              bgcolor: 'action.hover',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                          >
                            <ImageOutlined sx={{ fontSize: 20, color: 'text.disabled' }} />
                          </Box>
                        )}
                        <Typography
                          variant="body2"
                          fontWeight={600}
                          sx={{
                            cursor: 'pointer',
                            '&:hover': { color: 'primary.main' },
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                          onClick={() => navigate(`${base}/posts/${post.id}`)}
                        >
                          {post.title}
                        </Typography>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" alignItems="center" spacing={1}>
                        <Avatar src={post.author.avatarUrl ?? undefined} sx={{ width: 28, height: 28, fontSize: '0.8rem' }}>
                          {post.author.fullName.charAt(0)}
                        </Avatar>
                        <Typography variant="body2" color="text.secondary">
                          {post.author.fullName}
                        </Typography>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={isEventPost(post) ? t('posts.detail.type.event') : t('posts.detail.type.post')}
                        size="small"
                        color={isEventPost(post) ? 'secondary' : 'default'}
                        variant={isEventPost(post) ? 'filled' : 'outlined'}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {formatDate(post.submittedAt)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip size="small" label={post.status} color={statusColor(post.status)} />
                    </TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<OpenInNew />}
                          onClick={() => navigate(`${base}/posts/${post.id}`)}
                        >
                          {t('posts.review.actions.view')}
                        </Button>
                        {post.status === 'pending' && (
                          <>
                            <Button
                              size="small"
                              variant="contained"
                              color="success"
                              startIcon={<CheckCircleOutline />}
                              onClick={() => handleApprove(post)}
                              disabled={approveMutation.isPending}
                            >
                              {t('posts.review.actions.approve')}
                            </Button>
                            <Button
                              size="small"
                              variant="outlined"
                              color="error"
                              startIcon={<CancelOutlined />}
                              onClick={() => setDeclineTarget(post)}
                            >
                              {t('posts.review.actions.decline')}
                            </Button>
                          </>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
          <TablePagination
            component="div"
            count={total}
            page={page}
            rowsPerPage={pageSize}
            onPageChange={(_, next) => setPage(next)}
            onRowsPerPageChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(0);
            }}
            rowsPerPageOptions={[10, 25, 50]}
          />
        </Card>
      )}

      <DeclinePostDialog
        post={declineTarget}
        open={Boolean(declineTarget)}
        isPending={declineMutation.isPending}
        onClose={() => setDeclineTarget(null)}
        onConfirm={handleDeclineConfirm}
      />
      {clubId && (
        <CreateEventPostDialog open={createEventOpen} onClose={() => setCreateEventOpen(false)} clubId={clubId} clubName={clubName} />
      )}
    </Stack>
  );
}
