import { Alert, Button, Dialog, DialogActions, DialogContent, Divider, Stack, TextField } from '@mui/material';
import { useTranslation } from 'react-i18next';
import DialogHeader from 'shared/ui/components/DialogHeader';
import { getModerationReportDecisionLabel } from 'shared/status/moderationReportStatus';
import type { ModerationReport, ModerationStatus } from '../model/types';

type DecisionStatus = Exclude<ModerationStatus, 'pending'>;

interface ModerationDecisionDialogProps {
  selectedReport: ModerationReport | null;
  decisionStatus: DecisionStatus;
  decisionReason: string;
  isPending: boolean;
  onClose: () => void;
  onSubmit: () => void;
  onReasonChange: (reason: string) => void;
}

export function ModerationDecisionDialog({
  selectedReport,
  decisionStatus,
  decisionReason,
  isPending,
  onClose,
  onSubmit,
  onReasonChange
}: ModerationDecisionDialogProps) {
  const { t } = useTranslation();
  return (
    <Dialog open={Boolean(selectedReport)} onClose={onClose} fullWidth maxWidth="sm">
      <DialogHeader
        title={
          selectedReport
            ? `${getModerationReportDecisionLabel(decisionStatus)} ${t('mod.queue.decisionDialogContent', 'nội dung')}`
            : t('mod.queue.decisionDialogDefaultTitle', 'Quyết định kiểm duyệt')
        }
        subtitle={selectedReport?.post?.title}
        onClose={onClose}
        tone="warning"
      />
      <DialogContent sx={{ pt: 2.5 }}>
        <Stack spacing={2}>
          {selectedReport && <Alert severity="info">Bài viết: {selectedReport.post?.title || 'Bài viết chưa có tiêu đề'}</Alert>}
          <TextField
            label={t('mod.queue.decisionReasonLabel', 'Lý do quyết định *')}
            value={decisionReason}
            onChange={(event) => onReasonChange(event.target.value)}
            multiline
            minRows={3}
            placeholder={t('mod.queue.decisionReasonPlaceholder', 'Nhập lý do để lưu lịch sử kiểm duyệt')}
            fullWidth
          />
        </Stack>
      </DialogContent>
      <Divider />
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} disabled={isPending}>
          {t('mod.queue.cancel', 'Hủy')}
        </Button>
        <Button variant="contained" onClick={onSubmit} disabled={isPending || !decisionReason.trim()}>
          {isPending ? t('mod.jobsQueue.dialogSubmitting', 'Đang lưu...') : t('mod.queue.submit', 'Xác nhận')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
