import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import CareerTrendsChart from '../CareerTrendsChart';
import useCareerTrends from '../../hooks/useCareerTrends';

vi.mock('../../hooks/useCareerTrends', () => ({
  default: vi.fn(),
}));

vi.mock('react-apexcharts', () => ({
  default: () => <div data-testid="apex-chart" />
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

describe('CareerTrendsChart', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders loading state correctly', () => {
    vi.mocked(useCareerTrends).mockReturnValue({ data: null, isLoading: true } as any);
    render(<CareerTrendsChart />);
    
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('renders data correctly', () => {
    vi.mocked(useCareerTrends).mockReturnValue({
      isLoading: false,
      data: [
        { period: '2023-01', value: 10 },
        { period: '2023-02', value: 20 }
      ]
    } as any);

    render(<CareerTrendsChart />);
    
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
    expect(screen.getByTestId('apex-chart')).toBeInTheDocument();
  });
});
