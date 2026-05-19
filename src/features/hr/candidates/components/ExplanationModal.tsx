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

interface ExplanationModalProps {
  open: boolean;
  onClose: () => void;
  // Either jobId+userId (job-based explain + chat) OR queryText+userId (sourcing free-query explain, no chat)
  jobId?: string;
  queryText?: string;
  userId: string;
  candidateName: string | null;
}

// Render markdown-ish content: **bold** + newline paragraphs
const RenderedText = ({ text, showCursor }: { text: string; showCursor?: boolean }) => (
  <Box sx={{ lineHeight: 1.7 }}>
    {text.split('\n').map((line, i) => (
      <Typography key={i} variant="body2" component="p" sx={{ mb: 0.5 }}>
        {line
          .split(/(\*\*[^*]+\*\*)/)
          .map((part, j) => (part.startsWith('**') && part.endsWith('**') ? <strong key={j}>{part.slice(2, -2)}</strong> : part))}
      </Typography>
    ))}
    {showCursor && (
      <Typography component="span" sx={{ opacity: 0.5, animation: 'blink 1s steps(2) infinite' }}>
        ▋
      </Typography>
    )}
  </Box>
);

// Fallback chips when LLM doesn't include "Đề xuất câu hỏi" section (parse fail).
const FALLBACK_QUESTIONS = [
  'Câu hỏi nào HR nên hỏi khi phỏng vấn?',
  'Điểm rủi ro lớn nhất nếu hire ứng viên này?',
  'Ứng viên có phù hợp với role senior level không?'
];

/**
 * Split the LLM explanation into:
 *  - `body`: text without the "Đề xuất câu hỏi" section
 *  - `questions`: bullet items extracted from that section (LLM-tailored)
 *
 * Tolerates variant headings ("Đề xuất câu hỏi", "Câu hỏi đề xuất", etc.)
 * and ordered/unordered list markers.
 */
function extractSuggestedQuestions(explanation: string): { body: string; questions: string[] } {
  if (!explanation) return { body: '', questions: [] };
  const headerRegex = /\*\*\s*(Đề xuất câu hỏi|Câu hỏi đề xuất|Câu hỏi gợi ý)[:\s]*\*\*/i;
  const match = explanation.match(headerRegex);
  if (!match || match.index === undefined) {
    return { body: explanation, questions: [] };
  }
  const body = explanation.slice(0, match.index).trimEnd();
  const tail = explanation.slice(match.index + match[0].length).trim();
  const questions = tail
    .split(/\n+/)
    .map((line) => line.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').trim())
    .filter((q) => q.length > 0 && q.length < 200);
  return { body, questions };
}

const ExplanationModal = ({ open, onClose, jobId, queryText, userId, candidateName }: ExplanationModalProps) => {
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

  // Auto-fire initial explanation
  useEffect(() => {
    if (open && userId && (jobId || queryText)) {
      setChatHistory([]);
      setInput('');
      start();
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
    }
    prevChatLoadingRef.current = chatLoading;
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
    chatSend(next);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Stack direction="row" spacing={1} alignItems="center">
          <Psychology color="primary" />
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6">Lý do phù hợp</Typography>
            {candidateName && (
              <Typography variant="caption" color="text.secondary">
                {candidateName}
              </Typography>
            )}
          </Box>
        </Stack>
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
          <Alert severity="error">Không thể tạo giải thích. Vui lòng kiểm tra AI service và thử lại.</Alert>
        ) : (
          <Stack spacing={2}>
            {metadata && metadata.matched_skills.length > 0 && (
              <Box>
                <Typography variant="caption" color="text.secondary" gutterBottom display="block">
                  KỸ NĂNG PHÙ HỢP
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
                  KỸ NĂNG SUY LUẬN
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
