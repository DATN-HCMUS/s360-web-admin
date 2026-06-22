import { Stack, Skeleton } from '@mui/material';
import StatusTab from './StatusTab';
import type { HrJobStatus } from '../model/types';
import type { JobStatusTabConfig } from '../constants/statusTabs';

interface JobsStatusTabsProps {
  isLoading: boolean;
  tabs: JobStatusTabConfig[];
  counts?: Partial<Record<HrJobStatus | 'all', number>>;
  selected: HrJobStatus | 'all';
  onSelect: (status: HrJobStatus | 'all') => void;
}

const JobsStatusTabs = ({ isLoading, tabs, counts, selected, onSelect }: JobsStatusTabsProps) => (
  <Stack direction="row" spacing={2} sx={{ overflowX: 'auto', pb: 0.5 }}>
    {isLoading
      ? tabs.map((tab) => <Skeleton key={tab.key} variant="rounded" sx={{ flex: 1, minWidth: 140, height: 80, borderRadius: 3 }} />)
      : tabs.map((tab) => (
          <StatusTab
            key={tab.key}
            count={counts?.[tab.key] ?? 0}
            label={tab.label}
            selected={selected === tab.key}
            onClick={() => onSelect(tab.key)}
            color={tab.color}
            icon={tab.icon}
          />
        ))}
  </Stack>
);

export default JobsStatusTabs;
