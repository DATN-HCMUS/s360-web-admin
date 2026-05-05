import type { SkillFilters } from './types';

export const adminSkillKeys = {
  all: () => ['admin-skills'] as const,
  dataHealth: () => [...adminSkillKeys.all(), 'data-health'] as const,
  lists: () => [...adminSkillKeys.all(), 'list'] as const,
  list: (filters?: SkillFilters) =>
    [
      ...adminSkillKeys.lists(),
      filters?.search?.trim() ?? '',
      filters?.status ?? 'all'
    ] as const
};
