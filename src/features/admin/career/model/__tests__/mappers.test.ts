import { describe, it, expect } from 'vitest';
import {
  mapCareerOverview,
  mapTrendDataPoint,
  mapTopItem,
  mapDistributionItem,
} from '../mappers';
import type {
  RawCareerOverviewData,
  RawTrendDataPoint,
  RawTopItem,
  RawDistributionItem,
} from '../types';

describe('career mappers', () => {
  it('mapCareerOverview maps raw data to domain model correctly', () => {
    const raw: RawCareerOverviewData = {
      active_jobs: '10', // testing string to number
      new_jobs: 5,
      companies_posting: 3,
      applications: null as any, // testing falsy/null handling
      interviews: undefined as any,
      contact_reveals: 1,
      saves: 15,
      reports: 0,
      avg_salary: 1000,
      median_salary: null,
    };

    const result = mapCareerOverview(raw);

    expect(result).toEqual({
      activeJobs: 10,
      newJobs: 5,
      companiesPosting: 3,
      applications: 0,
      interviews: 0,
      contactReveals: 1,
      saves: 15,
      reports: 0,
      avgSalary: 1000,
      medianSalary: null,
    });
  });

  it('mapTrendDataPoint maps raw data correctly', () => {
    const raw: RawTrendDataPoint = {
      period: '2023-01',
      value: '20',
    };
    expect(mapTrendDataPoint(raw)).toEqual({
      period: '2023-01',
      value: 20,
    });
  });

  it('mapTopItem maps raw data correctly', () => {
    const raw: RawTopItem = {
      id: '1',
      name: 'Role',
      value: 10,
    };
    expect(mapTopItem(raw)).toEqual({
      id: '1',
      name: 'Role',
      value: 10,
    });
  });

  it('mapDistributionItem maps raw data correctly with label', () => {
    const raw: RawDistributionItem = {
      key: 'IT',
      label: 'Info Tech',
      value: 15,
    };
    expect(mapDistributionItem(raw)).toEqual({
      key: 'IT',
      label: 'Info Tech',
      value: 15,
    });
  });

  it('mapDistributionItem maps raw data correctly without label', () => {
    const raw: RawDistributionItem = {
      key: 'IT',
      value: 15,
    };
    expect(mapDistributionItem(raw)).toEqual({
      key: 'IT',
      label: null,
      value: 15,
    });
  });
});
