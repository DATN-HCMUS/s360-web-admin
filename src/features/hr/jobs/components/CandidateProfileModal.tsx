import { Dialog, DialogContent, DialogActions, Button, Stack, Divider, Typography, Box, Chip } from '@mui/material';
import DialogHeader from 'shared/ui/components/DialogHeader';
import type { CandidateItem } from '../model/types';
import CandidateAiSection from './CandidateAiSection';
import { CandidateProfileHeader, CandidateProfileDetails } from './CandidateProfileSections';
import { CandidateContactLinks } from './CandidateContactLinks';
import { useTranslation } from 'react-i18next';

interface CandidateProfileModalProps {
  open: boolean;
  candidate: CandidateItem | null;
  onClose: () => void;
  onRetryAi?: (applicationId: string) => void;
  isRetryingAi?: boolean;
}

export const CandidateProfileModal = ({ open, candidate, onClose, onRetryAi, isRetryingAi }: CandidateProfileModalProps) => {
  const { t } = useTranslation();
  if (!candidate) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
      <DialogHeader title={t('jobs.candidateProfile')} onClose={onClose} />

      <DialogContent sx={{ pt: 2.5 }}>
        <Stack spacing={3}>
          <CandidateProfileHeader candidate={candidate} />
          <Divider />
          <CandidateProfileDetails candidate={candidate} />
          {candidate.answers && candidate.answers.length > 0 && (
            <>
              <Divider />
              <Stack spacing={1.5}>
                <Typography variant="subtitle2" fontWeight={600} color="text.secondary">
                  Câu trả lời khi ứng tuyển
                </Typography>
                {candidate.answers.map((answer) => (
                  <Box key={answer.id}>
                    <Typography variant="body2" fontWeight={600}>
                      {answer.questionContent || 'Câu hỏi'}
                    </Typography>
                    {answer.questionType === 'text' ? (
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        {answer.textResponse || 'Trống'}
                      </Typography>
                    ) : (
                      <Stack direction="row" spacing={0.5} useFlexGap flexWrap="wrap" sx={{ mt: 0.5 }}>
                        {answer.selectedOptionContents.length > 0 ? (
                          answer.selectedOptionContents.map((opt, idx) => <Chip key={idx} label={opt} size="small" variant="outlined" />)
                        ) : (
                          <Typography variant="body2" color="text.secondary">
                            Trống
                          </Typography>
                        )}
                      </Stack>
                    )}
                  </Box>
                ))}
              </Stack>
            </>
          )}
          <CandidateContactLinks candidate={candidate} />

          {candidate.aiStatus && (
            <>
              <Divider />
              <CandidateAiSection candidate={candidate} onRetryAi={onRetryAi} isRetryingAi={isRetryingAi} />
            </>
          )}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5, pt: 1 }}>
        <Button onClick={onClose}>Đóng</Button>
      </DialogActions>
    </Dialog>
  );
};
