import { Button, Stack } from '@mui/material';
import type { HrJobListItem } from '../model/types';
import JobCard, { JobCardSkeleton } from './JobCard';
import SectionCard from 'shared/ui/components/SectionCard';
import { DataEmptyState, DataErrorState } from 'shared/ui/components/DataStates';
import { parseApiError } from 'shared/api/error';

interface JobsListSectionProps {
  t: (key: string, fallback?: string) => string;
  jobs: HrJobListItem[];
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  searchQuery: string;
  onRetry: () => void;
  onView: (job: HrJobListItem) => void;
  onEdit: (job: HrJobListItem) => void;
  onDuplicate: (job: HrJobListItem) => void;
  onDelete: (job: HrJobListItem) => void;
}

const JobsListSection = ({
  t,
  jobs,
  isLoading,
  isError,
  error,
  searchQuery,
  onRetry,
  onView,
  onEdit,
  onDuplicate,
  onDelete
}: JobsListSectionProps) => (
  <SectionCard tone="muted" contentSx={{ p: { xs: 2, md: 2.5 } }}>
    <Stack spacing={2}>
      {isLoading ? (
        Array.from({ length: 3 }).map((_, index) => <JobCardSkeleton key={index} />)
      ) : isError ? (
        <DataErrorState
          message={parseApiError(error, t('job.loadError', 'Không thể tải danh sách tin tuyển dụng. Vui lòng thử lại.')).message}
          action={
            <Button size="small" color="inherit" onClick={onRetry}>
              {t('common.retry', 'Thử lại')}
            </Button>
          }
          sx={{ p: 0 }}
        />
      ) : jobs.length === 0 ? (
        <DataEmptyState
          title={t('job.noJobsFound')}
          message={searchQuery ? `${t('job.noSearchResults')} "${searchQuery}"` : t('job.noJobsInCategory')}
          sx={{ py: 4 }}
        />
      ) : (
        jobs.map((job) => (
          <JobCard key={job.id} job={job} onView={onView} onEdit={onEdit} onDuplicate={onDuplicate} onDelete={onDelete} />
        ))
      )}
    </Stack>
  </SectionCard>
);

export default JobsListSection;
