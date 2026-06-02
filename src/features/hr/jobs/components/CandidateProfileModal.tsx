import {
  Dialog,
  DialogContent,
  DialogActions,
  Button,
  Stack,
  Divider,
} from '@mui/material';
import DialogHeader from 'shared/ui/components/DialogHeader';
import type { CandidateItem } from '../model/types';
import CandidateAiSection from './CandidateAiSection';
import { CandidateProfileHeader, CandidateProfileDetails } from './CandidateProfileSections';
import { CandidateContactLinks } from './CandidateContactLinks';

interface CandidateProfileModalProps {
  open: boolean;
  candidate: CandidateItem | null;
  onClose: () => void;
  onRetryAi?: (applicationId: string) => void;
  isRetryingAi?: boolean;
}

export const CandidateProfileModal = ({ open, candidate, onClose, onRetryAi, isRetryingAi }: CandidateProfileModalProps) => {
  if (!candidate) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
      <DialogHeader title="Hồ sơ ứng viên" onClose={onClose} />

      <DialogContent sx={{ pt: 2.5 }}>
        <Stack spacing={3}>
          <CandidateProfileHeader candidate={candidate} />
          <Divider />
          <CandidateProfileDetails candidate={candidate} />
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

