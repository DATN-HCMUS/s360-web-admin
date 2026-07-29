import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import CareerOverviewCard from '../CareerOverviewCard';
import useCareerOverview from '../../hooks/useCareerOverview';

vi.mock('../../hooks/useCareerOverview', () => ({
  default: vi.fn(),
}));

// Mock translation and Theme context if needed
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

describe('CareerOverviewCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders loading state correctly', () => {
    vi.mocked(useCareerOverview).mockReturnValue({ data: null, isLoading: true } as any);
    render(<CareerOverviewCard />);
    
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('renders data correctly', () => {
    vi.mocked(useCareerOverview).mockReturnValue({
      isLoading: false,
      data: {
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
      }
    } as any);

    render(<CareerOverviewCard />);
    
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument(); // activeJobs
    expect(screen.getByText('5')).toBeInTheDocument(); // newJobs
    expect(screen.getByText('3')).toBeInTheDocument(); // companiesPosting
    expect(screen.getByText('1,000')).toBeInTheDocument(); // avgSalary
  });

  it('handles null numeric fields correctly', () => {
    vi.mocked(useCareerOverview).mockReturnValue({
      isLoading: false,
      data: {
        activeJobs: null,
        newJobs: undefined,
        companiesPosting: '-',
      }
    } as any);

    render(<CareerOverviewCard />);
    
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
    const dashes = screen.getAllByText('-');
    expect(dashes.length).toBeGreaterThan(0);
  });
});
