export { default as AdminSchoolsPage } from './pages/AdminSchoolsPage';
export { default as AdminSchoolSubjectsPage } from './pages/AdminSchoolSubjectsPage';
export { adminSchoolsApi } from './api/adminSchoolsApi';
export { adminSchoolKeys } from './model/queryKeys';
export { useAdminSchool, useAdminSchools, useAdminSchoolSubjects, useUpsertAdminSubject, useDeleteAdminSubject } from './hooks/useSchools';

export type {
  AdminSchool,
  AdminSchoolFilters,
  AdminSchoolStatus,
  AdminSchoolType,
  AdminSubject,
  AdminSubjectFilters,
  AdminSubjectGradeScale,
  AdminSubjectStatus,
  AdminUpsertSubjectInput
} from './model/types';
