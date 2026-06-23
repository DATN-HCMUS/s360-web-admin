import type { AdminSchoolFilters, AdminSubjectFilters, AdminTrainingProgramFilters } from './types';

export const adminSchoolKeys = {
  all: () => ['admin-schools'] as const,
  lists: () => [...adminSchoolKeys.all(), 'list'] as const,
  detail: (schoolId: string) => [...adminSchoolKeys.all(), 'detail', schoolId] as const,
  list: (filters?: AdminSchoolFilters) =>
    [
      ...adminSchoolKeys.lists(),
      filters?.search?.trim() ?? '',
      filters?.type ?? 'all',
      filters?.status ?? 'all',
      filters?.city ?? 'all'
    ] as const,
  subjectsRoot: (schoolId: string) => [...adminSchoolKeys.all(), 'subjects', schoolId] as const,
  subjects: (schoolId: string, filters?: AdminSubjectFilters) =>
    [
      ...adminSchoolKeys.subjectsRoot(schoolId),
      filters?.search?.trim() ?? '',
      filters?.status ?? 'all',
      filters?.gradeScale ?? 'all'
    ] as const,
  trainingProgramsRoot: (schoolId: string) => [...adminSchoolKeys.all(), 'training-programs', schoolId] as const,
  trainingPrograms: (schoolId: string, filters?: AdminTrainingProgramFilters) =>
    [...adminSchoolKeys.trainingProgramsRoot(schoolId), filters?.search?.trim() ?? '', filters?.status ?? 'all'] as const
};
