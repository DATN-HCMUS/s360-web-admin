import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import CareerTopChart from '../CareerTopChart';
import useCareerTop from '../../hooks/useCareerTop';

vi.mock('../../hooks/useCareerTop', () => ({
  default: vi.fn(),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

describe('CareerTopChart', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders loading state correctly', () => {
    vi.mocked(useCareerTop).mockReturnValue({ data: null, isLoading: true } as any);
    render(<CareerTopChart />);
    
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('renders data correctly', () => {
    vi.mocked(useCareerTop).mockReturnValue({
      isLoading: false,
      data: [
        { id: '1', name: 'Google', value: 150 },
        { id: '2', name: 'Facebook', value: 100 }
      ]
    } as any);

    render(<CareerTopChart />);
    
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
    expect(screen.getByText('Google')).toBeInTheDocument();
    expect(screen.getByText('150')).toBeInTheDocument();
    expect(screen.getByText('Facebook')).toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument();
  });
});
