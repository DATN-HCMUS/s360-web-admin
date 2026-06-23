import { Block, CheckCircle, DraftsOutlined, HourglassEmpty, WorkOutline } from '@mui/icons-material';
import type { HrJobStatus } from '../model/types';

export interface JobStatusTabConfig {
  key: HrJobStatus | 'all';
  label: string;
  color?: string;
  icon?: React.ReactNode;
}

export const buildStatusTabs = (
  t: (key: string, fallback?: string) => string,
  palette: {
    primary: { main: string };
    success: { main: string };
    warning: { main: string };
    error: { main: string };
    text: { secondary: string };
  }
): JobStatusTabConfig[] => [
  { key: 'all', label: t('job.all'), color: palette.primary.main, icon: <WorkOutline sx={{ fontSize: 16 }} /> },
  { key: 'active', label: t('job.active'), color: palette.success.main, icon: <CheckCircle sx={{ fontSize: 16 }} /> },
  { key: 'pending', label: t('job.pending'), color: palette.warning.main, icon: <HourglassEmpty sx={{ fontSize: 16 }} /> },
  { key: 'expired', label: t('job.expired'), color: palette.error.main, icon: <Block sx={{ fontSize: 16 }} /> },
  { key: 'draft', label: t('job.draft'), color: palette.text.secondary, icon: <DraftsOutlined sx={{ fontSize: 16 }} /> }
];
