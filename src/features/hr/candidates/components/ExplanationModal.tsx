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
  LinearProgress
} from '@mui/material';
import { Psychology, Close } from '@mui/icons-material';
import { useMatchExplanation } from 'shared/api/aiMatchingService';

interface ExplanationModalProps {
  open: boolean;
  onClose: () => void;
  jobId: string;
  userId: string;
  candidateName: string | null;
}

const ExplanationModal = ({ open, onClose, jobId, userId, candidateName }: ExplanationModalProps) => {
  const { data, isLoading, isError } = useMatchExplanation(jobId, userId, open);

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

      <DialogContent dividers>
        {isLoading ? (
          <Stack spacing={2} alignItems="center" sx={{ py: 4 }}>
            <CircularProgress size={36} />
            <Typography variant="body2" color="text.secondary">
              Đang phân tích sự phù hợp...
            </Typography>
            <LinearProgress sx={{ width: '100%' }} />
          </Stack>
        ) : isError ? (
          <Alert severity="error">Không thể tạo giải thích. Vui lòng kiểm tra AI service và thử lại.</Alert>
        ) : data ? (
          <Stack spacing={2}>
            {data.matched_skills.length > 0 && (
              <Box>
                <Typography variant="caption" color="text.secondary" gutterBottom display="block">
                  KỸ NĂNG PHÙ HỢP
                </Typography>
                <Stack direction="row" spacing={0.5} flexWrap="wrap">
                  {data.matched_skills.map((skill) => (
                    <Chip key={skill} label={skill} size="small" color="success" variant="outlined" sx={{ mb: 0.5 }} />
                  ))}
                </Stack>
              </Box>
            )}
            <Box>
              <Typography variant="caption" color="text.secondary" gutterBottom display="block">
                PHÂN TÍCH CHI TIẾT
              </Typography>
              {/* Render **bold** markdown and newlines without extra dependencies */}
              <Box sx={{ lineHeight: 1.8 }}>
                {data.explanation.split('\n').map((line, i) => (
                  <Typography key={i} variant="body2" component="p" sx={{ mb: 0.5 }}>
                    {line
                      .split(/(\*\*[^*]+\*\*)/)
                      .map((part, j) =>
                        part.startsWith('**') && part.endsWith('**') ? <strong key={j}>{part.slice(2, -2)}</strong> : part
                      )}
                  </Typography>
                ))}
              </Box>
            </Box>
          </Stack>
        ) : null}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} startIcon={<Close />} size="small">
          Đóng
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ExplanationModal;
