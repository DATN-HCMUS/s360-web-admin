import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import CareerDistributionChart from '../CareerDistributionChart';
import useCareerDistribution from '../../hooks/useCareerDistribution';

vi.mock('../../hooks/useCareerDistribution', () => ({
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

describe('CareerDistributionChart', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders loading state correctly', () => {
    vi.mocked(useCareerDistribution).mockReturnValue({ data: null, isLoading: true } as any);
    render(<CareerDistributionChart />);
    
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('renders data correctly', () => {
    vi.mocked(useCareerDistribution).mockReturnValue({
      isLoading: false,
      data: [
        { key: 'IT', value: 100 },
        { label: 'Marketing', value: 50 }
      ]
    } as any);

    render(<CareerDistributionChart />);
    
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
    expect(screen.getByTestId('apex-chart')).toBeInTheDocument();
  });
});
