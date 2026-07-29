import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Stack,
  Chip,
  CircularProgress,
  Alert,
  Box,
  LinearProgress,
  TextField,
  IconButton,
  Paper
} from '@mui/material';
import { Psychology, Close, Send, AutoAwesome } from '@mui/icons-material';
import {
  useMatchExplanationStream,
  useMatchChatStream,
  useFreeQueryExplanationStream,
  type ChatMessage
} from 'shared/api/aiMatchingService';
import { DataErrorState } from 'shared/ui/components/DataStates';
import apiClient from 'shared/api/client';
import RenderedText from './RenderedText';
import { extractSuggestedQuestions, FALLBACK_QUESTIONS } from '../utils/explanationParser';
import { useTranslation } from 'react-i18next';

interface ExplanationModalProps {
  open: boolean;
  onClose: () => void;
  // Either jobId (job-based explain + chat) OR queryText (free-query explain, no chat)
  jobId?: string;
  queryText?: string;
  userId: string;
  candidateName: string | null;
}

const ExplanationModal = ({ open, onClose, jobId, queryText, userId, candidateName }: ExplanationModalProps) => {
  const { t } = useTranslation();
  const isFreeQuery = !!queryText && !jobId;

  // Both hooks always called (React rules). Inactive one stays idle via empty input guards.
  const jobStream = useMatchExplanationStream(jobId ?? '', userId);
  const freeStream = useFreeQueryExplanationStream(queryText ?? '', userId);
  const {
    metadata,
    text: initialText,
    done: initialDone,
    error: initialError,
    loading: initialLoading,
    start,
    stop
  } = isFreeQuery ? freeStream : jobStream;

  // Chat is job-based only — ai-service /chat endpoint needs a real job_id.
  const {
    reply: chatReply,
    loading: chatLoading,
    error: chatError,
    send: chatSend,
    stop: chatStop
  } = useMatchChatStream(jobId ?? '', userId);

  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Persist one chat turn (company-scoped thread per job + candidate). Fire-and-forget.
  const persistMessage = (role: 'user' | 'assistant', content: string) => {
    if (!jobId || !content.trim()) return;
    apiClient
      .post(`/admin/hr/jobs/${jobId}/chat/${userId}/messages`, { role, content })
      .catch((err) => console.warn('Failed to persist chat message', err));
  };

  // Auto-fire initial explanation + load persisted chat history for this candidate
  useEffect(() => {
    if (open && userId && (jobId || queryText)) {
      setChatHistory([]);
      setInput('');
      start();
      if (jobId) {
        apiClient
          .get(`/admin/hr/jobs/${jobId}/chat/${userId}/history`)
          .then((res) => {
            const msgs = (res.data?.data ?? []) as { role: string; content: string }[];
            setChatHistory(msgs.map((m) => ({ role: m.role as ChatMessage['role'], content: m.content })));
          })
          .catch(() => {});
      }
    }
    return () => {
      stop();
      chatStop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, jobId, queryText, userId]);

  // When chat reply finishes (loading flips off after streaming), commit it to history
  const prevChatLoadingRef = useRef(false);
  useEffect(() => {
    if (prevChatLoadingRef.current && !chatLoading && chatReply.trim()) {
      setChatHistory((h) => [...h, { role: 'assistant', content: chatReply }]);
      // Don't persist a reply that errored/truncated mid-stream.
      if (!chatError) persistMessage('assistant', chatReply);
    }
    prevChatLoadingRef.current = chatLoading;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatLoading, chatReply]);

  // Auto-scroll to bottom on new content
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [initialText, chatHistory, chatReply]);

  const initialShowSpinner = initialLoading && !metadata && !initialText;
  const initialStreaming = initialLoading && !initialDone;
  const canSend = useMemo(() => initialDone && !chatLoading && input.trim().length > 0, [initialDone, chatLoading, input]);

  // Strip "Đề xuất câu hỏi" tail off the display body so it isn't shown twice.
  // While streaming, only attempt extraction once the section header has arrived
  // — avoids flicker as chunks accumulate mid-paragraph.
  const { body: explanationBody, questions: suggestedFromLlm } = useMemo(() => extractSuggestedQuestions(initialText), [initialText]);
  const suggestedQuestions = suggestedFromLlm.length > 0 ? suggestedFromLlm : FALLBACK_QUESTIONS;

  const handleSend = (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || chatLoading || !initialDone) return;
    const next: ChatMessage[] = [...chatHistory, { role: 'user', content: text }];
    setChatHistory(next);
    setInput('');
    persistMessage('user', text);
    chatSend(next);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle
        component="div"
        sx={(theme) => ({
          px: 3,
          pt: 2.5,
          pb: 1.75,
          backgroundImage: `linear-gradient(135deg, ${theme.palette.primary.main}0F 0%, transparent 65%)`,
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 1
        })}
      >
        <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0 }}>
          <Psychology color="primary" />
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h6" fontWeight={700} color="primary.main">
              Lý do phù hợp
            </Typography>
            {candidateName && (
              <Typography variant="caption" color="text.secondary">
                {candidateName}
              </Typography>
            )}
          </Box>
        </Stack>
        <IconButton size="small" onClick={onClose} sx={{ color: 'text.secondary', '&:hover': { bgcolor: 'action.hover' } }}>
          <Close fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers ref={scrollRef} sx={{ maxHeight: '70vh' }}>
        {initialShowSpinner ? (
          <Stack spacing={2} alignItems="center" sx={{ py: 4 }}>
            <CircularProgress size={36} />
            <Typography variant="body2" color="text.secondary">
              Đang phân tích sự phù hợp...
            </Typography>
            <LinearProgress sx={{ width: '100%' }} />
          </Stack>
        ) : initialError && !initialText ? (
          <DataErrorState message={t('explanation.createError')} sx={{ p: 0 }} />
        ) : (
          <Stack spacing={2}>
            {metadata && metadata.matched_skills.length > 0 && (
              <Box>
                <Typography variant="caption" color="text.secondary" gutterBottom display="block">
                  KHỚP TRỰC TIẾP VỚI JD
                </Typography>
                <Stack direction="row" spacing={0.5} flexWrap="wrap">
                  {metadata.matched_skills.map((skill) => (
                    <Chip key={skill} label={skill} size="small" color="success" variant="outlined" sx={{ mb: 0.5 }} />
                  ))}
                </Stack>
              </Box>
            )}
            {metadata && metadata.inferred_skills.length > 0 && (
              <Box>
                <Typography variant="caption" color="text.secondary" gutterBottom display="block">
                  NĂNG LỰC SUY RA TỪ HỒ SƠ
                </Typography>
                <Stack direction="row" spacing={0.5} flexWrap="wrap">
                  {metadata.inferred_skills.map((skill) => (
                    <Chip key={skill} label={skill} size="small" color="info" variant="outlined" sx={{ mb: 0.5 }} />
                  ))}
                </Stack>
              </Box>
            )}

            {(explanationBody || initialStreaming) && (
              <Box>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                  <Typography variant="caption" color="text.secondary">
                    PHÂN TÍCH NHANH
                  </Typography>
                  {initialStreaming && <CircularProgress size={12} thickness={6} />}
                </Stack>
                <RenderedText text={explanationBody} showCursor={initialStreaming} />
              </Box>
            )}

            {/* Chat history (job mode only) */}
            {!isFreeQuery &&
              chatHistory.map((msg, idx) => (
                <Paper
                  key={idx}
                  elevation={0}
                  sx={{
                    p: 1.5,
                    bgcolor: msg.role === 'user' ? 'primary.50' : 'grey.50',
                    border: '1px solid',
                    borderColor: msg.role === 'user' ? 'primary.100' : 'grey.200'
                  }}
                >
                  <Typography variant="caption" color="text.secondary" gutterBottom display="block">
                    {msg.role === 'user' ? 'HR' : 'AI'}
                  </Typography>
                  <RenderedText text={msg.content} />
                </Paper>
              ))}

            {/* Live chat reply being streamed (job mode only) */}
            {!isFreeQuery && chatLoading && (
              <Paper elevation={0} sx={{ p: 1.5, bgcolor: 'grey.50', border: '1px solid', borderColor: 'grey.200' }}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                  <Typography variant="caption" color="text.secondary">
                    AI
                  </Typography>
                  <CircularProgress size={12} thickness={6} />
                </Stack>
                <RenderedText text={chatReply} showCursor />
              </Paper>
            )}

            {!isFreeQuery && chatError && <Alert severity="warning">Chat ngắt: {chatError}</Alert>}

            {/* Suggested questions — job mode only (chat depends on job_id) */}
            {!isFreeQuery && initialDone && chatHistory.length === 0 && !chatLoading && (
              <Box>
                <Typography variant="caption" color="text.secondary" gutterBottom display="block">
                  {suggestedFromLlm.length > 0 ? 'CÂU HỎI ĐỀ XUẤT (AI)' : 'GỢI Ý CÂU HỎI THÊM'}
                </Typography>
                <Stack direction="column" spacing={0.5}>
                  {suggestedQuestions.map((q) => (
                    <Chip
                      key={q}
                      label={q}
                      size="small"
                      icon={<AutoAwesome sx={{ fontSize: 14 }} />}
                      onClick={() => handleSend(q)}
                      clickable
                      sx={{
                        justifyContent: 'flex-start',
                        height: 'auto',
                        py: 0.5,
                        '& .MuiChip-label': { whiteSpace: 'normal', textAlign: 'left' }
                      }}
                    />
                  ))}
                </Stack>
              </Box>
            )}
          </Stack>
        )}
      </DialogContent>

      <DialogActions sx={{ flexDirection: 'column', alignItems: 'stretch', gap: 1, p: 2 }}>
        {/* Chat input — job mode only (free-query has no chat backend) */}
        {!isFreeQuery && (
          <Stack direction="row" spacing={1} sx={{ width: '100%' }}>
            <TextField
              fullWidth
              size="small"
              placeholder={initialDone ? 'Hỏi thêm về ứng viên...' : 'Đang chờ phân tích ban đầu...'}
              value={input}
              disabled={!initialDone || chatLoading}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
            />
            <IconButton color="primary" disabled={!canSend} onClick={() => handleSend()}>
              <Send />
            </IconButton>
          </Stack>
        )}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button onClick={onClose} startIcon={<Close />} size="small">
            Đóng
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};

export default ExplanationModal;
