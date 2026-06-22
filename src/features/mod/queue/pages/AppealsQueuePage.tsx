import PageShell from 'shared/ui/components/PageShell';
import SectionCard from 'shared/ui/components/SectionCard';
import {
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  MenuItem,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import DialogHeader from 'shared/ui/components/DialogHeader';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import { DataEmptyState, DataErrorState, DataLoadingState } from 'shared/ui/components/DataStates';
import { formatDateTimeSafe } from 'shared/formatters/dateTime';
import { useTranslation } from 'react-i18next';
import {
  getAppealDecisionButtonLabel,
  getAppealDecisionTitle,
  getModerationAppealStatusColor,
  getModerationAppealStatusFilterLabel,
  getModerationAppealStatusLabel
} from 'shared/status/moderationAppealStatus';
import type { ModerationAppealStatusFilter } from '../model/types';
import { useAppealsQueuePage } from '../hooks/useAppealsQueuePage';

export default function AppealsQueuePage() {
  const { t } = useTranslation();
  const { state, dispatch, appeals, appealsQuery, reviewAppealMutation, openReviewDialog, closeReviewDialog, submitReview } =
    useAppealsQueuePage();

  return (
    <PageShell eyebrow={t('mod.appeals.eyebrow')} title={t('mod.appeals.title')} subtitle={t('mod.appeals.subtitle')}>
      <SectionCard>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2.5 }}>
          <TextField
            select
            label={t('mod.appeals.statusFilter')}
            value={state.statusFilter}
            onChange={(event) => dispatch({ type: 'setStatusFilter', payload: event.target.value as ModerationAppealStatusFilter })}
            sx={{ minWidth: 220 }}
          >
            {(['pending', 'approved', 'rejected', 'all'] as const).map((status) => (
              <MenuItem key={status} value={status}>
                {getModerationAppealStatusFilterLabel(status)}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label={t('mod.appeals.searchLabel')}
            value={state.keyword}
            onChange={(event) => dispatch({ type: 'setKeyword', payload: event.target.value })}
            sx={{ minWidth: 280 }}
          />
        </Stack>

        {appealsQuery.isLoading && <DataLoadingState message={t('mod.appeals.loading')} sx={{ py: 6 }} />}

        {appealsQuery.isError && <DataErrorState message={t('mod.appeals.loadError')} sx={{ p: 0, mb: 2 }} />}

        {!appealsQuery.isLoading && !appealsQuery.isError && appeals.length === 0 && (
          <DataEmptyState message={t('mod.appeals.noAppeals')} sx={{ py: 4, mb: 2 }} />
        )}

        <Stack spacing={2}>
          {appeals.map((appeal) => {
            const isPending = appeal.status === 'pending';

            return (
              <Card key={appeal.id} variant="outlined">
                <CardContent>
                  <Stack spacing={1.5}>
                    <Stack
                      direction={{ xs: 'column', sm: 'row' }}
                      spacing={1.5}
                      justifyContent="space-between"
                      alignItems={{ sm: 'center' }}
                    >
                      <Stack direction="row" spacing={1.2} alignItems="center" flexWrap="wrap" useFlexGap>
                        <Typography variant="subtitle1" fontWeight={700}>
                          {appeal.jobTitle || t('mod.appeals.noJobTitle')}
                        </Typography>
                        <Chip
                          size="small"
                          color={getModerationAppealStatusColor(appeal.status)}
                          label={getModerationAppealStatusLabel(appeal.status)}
                        />
                      </Stack>
                      <Typography variant="caption" color="text.secondary">
                        {t('mod.appeals.createdAt')}: {formatDateTimeSafe(appeal.createdAt, { fallback: t('common.none') })}
                      </Typography>
                    </Stack>

                    <Typography variant="body2" color="text.secondary">
                      {t('mod.appeals.company')}: {appeal.companyName || t('common.none')}
                    </Typography>

                    <Typography variant="body2">
                      {t('mod.appeals.appealReason')}: {appeal.reason}
                    </Typography>

                    {appeal.reviewNote && (
                      <Typography variant="body2" color="text.secondary">
                        {t('mod.appeals.reviewNote')}: {appeal.reviewNote}
                      </Typography>
                    )}

                    {appeal.reviewedAt && (
                      <Typography variant="caption" color="text.secondary">
                        {t('mod.appeals.reviewedAt')}: {formatDateTimeSafe(appeal.reviewedAt, { fallback: t('common.none') })}
                      </Typography>
                    )}

                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                      <Button
                        variant="contained"
                        color="success"
                        startIcon={<CheckCircleOutlineIcon />}
                        disabled={!isPending || reviewAppealMutation.isPending}
                        onClick={() => openReviewDialog(appeal, 'approve')}
                      >
                        {t('mod.appeals.approve')}
                      </Button>
                      <Button
                        variant="outlined"
                        color="error"
                        startIcon={<HighlightOffIcon />}
                        disabled={!isPending || reviewAppealMutation.isPending}
                        onClick={() => openReviewDialog(appeal, 'reject')}
                      >
                        {t('mod.appeals.reject')}
                      </Button>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            );
          })}
        </Stack>

        <Dialog open={Boolean(state.selectedAppeal)} onClose={closeReviewDialog} fullWidth maxWidth="sm">
          <DialogHeader
            title={getAppealDecisionTitle(state.decision)}
            subtitle={state.selectedAppeal ? `${state.selectedAppeal.jobTitle} — ${state.selectedAppeal.companyName}` : undefined}
            onClose={closeReviewDialog}
            tone="warning"
          />
          <DialogContent sx={{ pt: 2.5 }}>
            <TextField
              label={t('mod.appeals.reviewNoteLabel')}
              value={state.reviewNote}
              onChange={(event) => dispatch({ type: 'setReviewNote', payload: event.target.value })}
              multiline
              minRows={3}
              placeholder={t('mod.appeals.reviewNotePlaceholder')}
              fullWidth
            />
          </DialogContent>
          <Divider />
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={closeReviewDialog} disabled={reviewAppealMutation.isPending}>
              {t('mod.appeals.cancel')}
            </Button>
            <Button variant="contained" onClick={submitReview} disabled={reviewAppealMutation.isPending}>
              {reviewAppealMutation.isPending ? t('mod.appeals.saving') : getAppealDecisionButtonLabel(state.decision)}
            </Button>
          </DialogActions>
        </Dialog>
      </SectionCard>
    </PageShell>
  );
}
