import { describe, it, expect, vi, beforeEach } from 'vitest';
import adminCareerMetricsApi from '../adminCareerMetricsApi';
import apiClient from 'shared/api/client';

vi.mock('shared/api/client', () => ({
  default: {
    get: vi.fn(),
  },
}));

describe('adminCareerMetricsApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('getOverview fetches and maps overview data', async () => {
    const mockRawData = {
      active_jobs: 10,
      new_jobs: 5,
      companies_posting: 3,
      applications: 20,
      interviews: 2,
      contact_reveals: 1,
      saves: 15,
      reports: 0,
      avg_salary: 1000,
      median_salary: 800,
    };
    
    vi.mocked(apiClient.get).mockResolvedValueOnce({ data: { data: mockRawData } });
    
    const result = await adminCareerMetricsApi.getOverview('30d');
    
    expect(apiClient.get).toHaveBeenCalledWith('/admin/career/metrics/overview', { params: { period: '30d' } });
    expect(result).toEqual({
      activeJobs: 10,
      newJobs: 5,
      companiesPosting: 3,
      applications: 20,
      interviews: 2,
      contactReveals: 1,
      saves: 15,
      reports: 0,
      avgSalary: 1000,
      medianSalary: 800,
    });
  });

  it('getTrends fetches and maps trend data', async () => {
    const mockRawData = [
      { period: '2023-01', value: 10 },
      { period: '2023-02', value: 20 },
    ];
    
    vi.mocked(apiClient.get).mockResolvedValueOnce({ data: { data: mockRawData } });
    
    const result = await adminCareerMetricsApi.getTrends({ metric: 'jobs' });
    
    expect(apiClient.get).toHaveBeenCalledWith('/admin/career/metrics/trends', { params: { metric: 'jobs' } });
    expect(result).toEqual([
      { period: '2023-01', value: 10 },
      { period: '2023-02', value: 20 },
    ]);
  });

  it('getTrends handles empty or non-array responses', async () => {
    vi.mocked(apiClient.get).mockResolvedValueOnce({ data: { data: null } });
    
    const result = await adminCareerMetricsApi.getTrends({ metric: 'jobs' });
    
    expect(result).toEqual([]);
  });

  it('getTop fetches and maps top items', async () => {
    const mockRawData = [
      { id: '1', name: 'Software Engineer', value: 50 },
    ];
    
    vi.mocked(apiClient.get).mockResolvedValueOnce({ data: { data: mockRawData } });
    
    const result = await adminCareerMetricsApi.getTop('roles', 5);
    
    expect(apiClient.get).toHaveBeenCalledWith('/admin/career/metrics/top', { params: { metric: 'roles', limit: 5 } });
    expect(result).toEqual([
      { id: '1', name: 'Software Engineer', value: 50 },
    ]);
  });

  it('getTop handles empty or non-array responses', async () => {
    vi.mocked(apiClient.get).mockResolvedValueOnce({ data: { data: undefined } });
    
    const result = await adminCareerMetricsApi.getTop('roles');
    
    expect(result).toEqual([]);
  });

  it('getDistribution fetches and maps distribution data', async () => {
    const mockRawData = [
      { key: 'IT', label: 'Information Technology', value: 30 },
    ];
    
    vi.mocked(apiClient.get).mockResolvedValueOnce({ data: { data: mockRawData } });
    
    const result = await adminCareerMetricsApi.getDistribution('industry');
    
    expect(apiClient.get).toHaveBeenCalledWith('/admin/career/metrics/distribution', { params: { by: 'industry' } });
    expect(result).toEqual([
      { key: 'IT', label: 'Information Technology', value: 30 },
    ]);
  });

  it('getDistribution handles empty or non-array responses', async () => {
    vi.mocked(apiClient.get).mockResolvedValueOnce({ data: { data: 'not array' } });
    
    const result = await adminCareerMetricsApi.getDistribution('industry');
    
    expect(result).toEqual([]);
  });
});
