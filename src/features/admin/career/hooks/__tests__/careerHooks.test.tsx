import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { useCareerOverview } from '../useCareerOverview';
import { useCareerDistribution } from '../useCareerDistribution';
import { useCareerTop } from '../useCareerTop';
import { useCareerTrends } from '../useCareerTrends';
import adminCareerMetricsApi from '../../api/adminCareerMetricsApi';

vi.mock('../../api/adminCareerMetricsApi', () => ({
  default: {
    getOverview: vi.fn(),
    getDistribution: vi.fn(),
    getTop: vi.fn(),
    getTrends: vi.fn(),
  }
}));

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

describe('admin career hooks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('useCareerOverview fetches data', async () => {
    vi.mocked(adminCareerMetricsApi.getOverview).mockResolvedValueOnce({ activeJobs: 10 } as any);
    const { result } = renderHook(() => useCareerOverview('30d'), { wrapper: createWrapper() });
    
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual({ activeJobs: 10 });
    expect(adminCareerMetricsApi.getOverview).toHaveBeenCalledWith('30d');
  });

  it('useCareerDistribution fetches data', async () => {
    vi.mocked(adminCareerMetricsApi.getDistribution).mockResolvedValueOnce([{ key: 'a', value: 1 }] as any);
    const { result } = renderHook(() => useCareerDistribution('industry'), { wrapper: createWrapper() });
    
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual([{ key: 'a', value: 1 }]);
    expect(adminCareerMetricsApi.getDistribution).toHaveBeenCalledWith('industry');
  });

  it('useCareerTop fetches data', async () => {
    vi.mocked(adminCareerMetricsApi.getTop).mockResolvedValueOnce([{ id: '1', name: 'a', value: 1 }] as any);
    const { result } = renderHook(() => useCareerTop('skills'), { wrapper: createWrapper() });
    
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual([{ id: '1', name: 'a', value: 1 }]);
    expect(adminCareerMetricsApi.getTop).toHaveBeenCalledWith('skills', 5);
  });

  it('useCareerTrends fetches data', async () => {
    vi.mocked(adminCareerMetricsApi.getTrends).mockResolvedValueOnce([{ period: '2023', value: 1 }] as any);
    const { result } = renderHook(() => useCareerTrends('views'), { wrapper: createWrapper() });
    
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual([{ period: '2023', value: 1 }]);
    expect(adminCareerMetricsApi.getTrends).toHaveBeenCalledWith({ metric: 'views', start_date: undefined, end_date: undefined, group_by: 'day' });
  });
});
