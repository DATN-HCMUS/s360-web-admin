import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Snackbar,
  Tooltip,
  Typography
} from '@mui/material';
import { ContentCopy as CopyIcon } from '@mui/icons-material';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { formatDateTimeSafe } from 'shared/formatters/dateTime';
import type { ChatReport } from '../pages/AdminChatReportsPage';

interface ChatReportDetailDialogProps {
  open: boolean;
  report: ChatReport | null;
  onClose: () => void;
  getRoleColor: (role: string) => 'primary' | 'success' | 'warning' | 'default';
  getUserLabel: (r: ChatReport) => string;
  buildFullTranscript: (r: ChatReport) => string;
}

export default function ChatReportDetailDialog({
  open,
  report,
  onClose,
  getRoleColor,
  getUserLabel,
  buildFullTranscript
}: ChatReportDetailDialogProps) {
  const { t } = useTranslation();
  const [copySnackOpen, setCopySnackOpen] = useState(false);

  const handleCopyTranscript = () => {
    if (!report) return;
    const text = buildFullTranscript(report);
    navigator.clipboard.writeText(text).then(
      () => setCopySnackOpen(true),
      () => {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        setCopySnackOpen(true);
      }
    );
  };

  return (
    <>
      <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth scroll="paper">
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            {t('admin.chatReports.detailTitle')}
            {report?.createdAt && (
              <Typography variant="body2" color="text.secondary">
                {formatDateTimeSafe(report.createdAt, { fallback: '\u2014' })}
              </Typography>
            )}
          </Box>
          <Tooltip title={t('admin.chatReports.copyTranscript')}>
            <IconButton onClick={handleCopyTranscript} size="small">
              <CopyIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </DialogTitle>
        <DialogContent dividers>
          {report && (
            <Box>
              <Box sx={{ mb: 2, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Chip label={`${t('admin.chatReports.sessionLabel')}: ${report.sessionId || '\u2014'}`} size="small" />
                <Chip label={`${t('admin.chatReports.userLabel')}: ${getUserLabel(report)}`} size="small" />
                {report.reason && (
                  <Chip label={`${t('common.reason')}: ${report.reason}`} size="small" color="warning" />
                )}
              </Box>
              <Paper variant="outlined" sx={{ p: 2, maxHeight: 500, overflow: 'auto' }}>
                {report.messages?.map((rawMsg: any, i) => {
                  const msg = {
                    ...rawMsg,
                    cards: rawMsg.cards || undefined,
                    followUpSuggestions: rawMsg.followUpSuggestions || rawMsg.follow_up_suggestions || undefined,
                    actionProposals: rawMsg.actionProposals || rawMsg.action_proposals || undefined
                  };
                  return (
                    <Box
                      key={i}
                      sx={(theme) => ({
                        mb: 1.5,
                        p: 1.5,
                        borderRadius: 1,
                        bgcolor:
                          msg.role === 'user'
                            ? theme.palette.primary.main + '0A'
                            : msg.role === 'assistant'
                              ? theme.palette.success.main + '0A'
                              : theme.palette.grey[100],
                        border: '1px solid',
                        borderColor:
                          msg.role === 'user'
                            ? theme.palette.primary.main + '33'
                            : msg.role === 'assistant'
                              ? theme.palette.success.main + '33'
                              : theme.palette.grey[300]
                      })}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <Chip label={msg.role} size="small" color={getRoleColor(msg.role)} sx={{ height: 20, fontSize: 11 }} />
                        <Typography variant="caption" color="text.secondary">
                          #{i + 1}
                        </Typography>
                      </Box>
                      {msg.text && (
                        <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                          {msg.text}
                        </Typography>
                      )}
                      {msg.cards && msg.cards.length > 0 && (
                        <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                          {msg.cards.map((card: { type: string; data: Record<string, unknown> }, ci: number) => (
                            <Chip
                              key={ci}
                              label={`\u{1F4CB} ${card.type}`}
                              size="small"
                              variant="outlined"
                              color="info"
                              sx={{ alignSelf: 'flex-start' }}
                            />
                          ))}
                        </Box>
                      )}
                      {msg.followUpSuggestions && msg.followUpSuggestions.length > 0 && (
                        <Box sx={{ mt: 1 }}>
                          <Typography variant="caption" color="text.secondary" fontWeight={600}>
                            {t('admin.chatReports.followUpLabel')}
                          </Typography>
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.5 }}>
                            {msg.followUpSuggestions.map((f: string, fi: number) => (
                              <Chip key={fi} label={f} size="small" variant="outlined" color="secondary" sx={{ fontSize: 11 }} />
                            ))}
                          </Box>
                        </Box>
                      )}
                      {msg.actionProposals && (
                        <Box sx={{ mt: 1 }}>
                          <Chip
                            label={t('admin.chatReports.actionExecuted')}
                            size="small"
                            color="warning"
                            variant="outlined"
                            sx={{ alignSelf: 'flex-start', fontSize: 11 }}
                          />
                        </Box>
                      )}
                    </Box>
                  );
                })}
              </Paper>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCopyTranscript} startIcon={<CopyIcon />}>
            {t('admin.chatReports.copyTranscript')}
          </Button>
          <Button onClick={onClose}>{t('common.close')}</Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={copySnackOpen}
        autoHideDuration={2000}
        onClose={() => setCopySnackOpen(false)}
        message={t('admin.chatReports.copiedToClipboard')}
      />
    </>
  );
}