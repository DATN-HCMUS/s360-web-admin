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
import { Add, Search, CheckCircleOutline, CancelOutlined, OpenInNew } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useClubManagerAreaPrefix } from 'shared/hooks/useClubManagerBasePath';
import { notifyError, notifySuccess } from 'utils/notification';
import { parseApiError } from 'shared/api/error';
import { usePosts, useApprovePost, useDeclinePost } from '../index';
import type { AdminPost, PostStatus } from '../model/types';
import DeclinePostDialog from './DeclinePostDialog';
import CreateEventPostDialog from './CreateEventPostDialog';

type TabStatus = 'all' | PostStatus;

const STATUS_TABS: Array<{ key: TabStatus; label: string }> = [
  { key: 'pending', label: 'Pending' },
  { key: 'published', label: 'Published' },
  { key: 'declined', label: 'Declined' },
  { key: 'all', label: 'All' }
];

const statusColor = (status: PostStatus) => {
  if (status === 'published') return 'success';
  if (status === 'declined') return 'error';
  return 'warning';
};

const formatDate = (value: string) => new Date(value).toLocaleDateString('vi-VN');
const isEventPost = (post: AdminPost) => post.tags.some((tag) => tag.toLowerCase() === 'event');

export default function PostsReviewPage({ clubId, clubName }: { clubId?: string; clubName?: string } = {}) {
  const navigate = useNavigate();
  const base = useClubManagerAreaPrefix();
  const [tab, setTab] = useState<TabStatus>('pending');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [declineTarget, setDeclineTarget] = useState<AdminPost | null>(null);
  const [createEventOpen, setCreateEventOpen] = useState(false);

  const filters = { status: tab, search: search.trim() || undefined, page, pageSize, ...(clubId && { clubId }) };
  const { data: result, isLoading, isError } = usePosts(filters);
  const approveMutation = useApprovePost(clubId);
  const declineMutation = useDeclinePost(clubId);

  const rows = result?.data ?? [];
  const total = result?.total ?? 0;

  const handleApprove = async (post: AdminPost) => {
    try {
      await approveMutation.mutateAsync({ postId: post.id });
      notifySuccess(`"${post.title}" approved and published.`);
    } catch (error) {
      notifyError(parseApiError(error, 'Failed to approve post.').message);
    }
  };

  const handleDeclineConfirm = async (reason: string) => {
    if (!declineTarget) return;
    try {
      await declineMutation.mutateAsync({ postId: declineTarget.id, reason });
      notifySuccess(`"${declineTarget.title}" declined.`);
      setDeclineTarget(null);
    } catch (error) {
      notifyError(parseApiError(error, 'Failed to decline post.').message);
    }
  };

  return (
    <Stack spacing={3} sx={{ pt: 2 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" spacing={2}>
        <Box>
          <Typography variant="h3" fontWeight={700}>
            Post Review
          </Typography>
          <Typography color="text.secondary">
            {clubId ? 'Review posts and create Event posts for this club.' : 'Review and moderate club post submissions.'}
          </Typography>
        </Box>
        {clubId && (
          <Button variant="contained" startIcon={<Add />} onClick={() => setCreateEventOpen(true)}>
            Tạo Event post
          </Button>
        )}
      </Stack>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ md: 'center' }}>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {STATUS_TABS.map((t) => (
            <Chip
              key={t.key}
              label={t.label}
              clickable
              color={tab === t.key ? 'primary' : 'default'}
              variant={tab === t.key ? 'filled' : 'outlined'}
              onClick={() => {
                setTab(t.key);
                setPage(0);
              }}
              sx={{ fontWeight: tab === t.key ? 700 : 500 }}
            />
          ))}
        </Stack>
        <TextField
          size="small"
          placeholder="Search by title or author..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(0);
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search sx={{ color: 'text.secondary', fontSize: 18 }} />
              </InputAdornment>
            )
          }}
          sx={{ minWidth: 280 }}
        />
      </Stack>

      {isLoading && (
        <Stack alignItems="center" sx={{ py: 6 }}>
          <CircularProgress />
        </Stack>
      )}

      {isError && <Alert severity="error">Failed to load posts.</Alert>}
      {!isLoading && rows.length === 0 && <Alert severity="info">No posts found.</Alert>}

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
                  <TableCell>Post</TableCell>
                  <TableCell>Author</TableCell>
                  <TableCell>Club</TableCell>
                  <TableCell>Submitted</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((post) => (
                  <TableRow key={post.id} hover sx={{ '& td': { py: 1.5 } }}>
                    <TableCell sx={{ maxWidth: 300 }}>
                      <Stack direction="row" alignItems="center" spacing={1.5}>
                        {post.thumbnailUrl && (
                          <Box
                            component="img"
                            src={post.thumbnailUrl}
                            alt=""
                            sx={{ width: 60, height: 40, objectFit: 'cover', borderRadius: 1, flexShrink: 0 }}
                          />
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
                        {isEventPost(post) && <Chip label="Event" size="small" color="secondary" sx={{ height: 20, fontSize: '0.7rem' }} />}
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
                      <Typography variant="body2" color="text.secondary">
                        {post.clubName}
                      </Typography>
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
                          View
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
                              Approve
                            </Button>
                            <Button
                              size="small"
                              variant="outlined"
                              color="error"
                              startIcon={<CancelOutlined />}
                              onClick={() => setDeclineTarget(post)}
                            >
                              Decline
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
