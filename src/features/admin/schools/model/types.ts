export type AdminSchoolStatus = 'active' | 'inactive';
export type AdminSchoolType = 'university' | 'college';
export type AdminSubjectStatus = 'active' | 'inactive';
export type AdminSubjectGradeScale = '4.0' | '10' | 'letter';

export interface AdminSchool {
  id: string;
  code: string;
  name: string;
  shortName: string;
  type: AdminSchoolType;
  city: string;
  district: string;
  address: string;
  website: string;
  description: string;
  status: AdminSchoolStatus;
  subjectCount: number;
  updatedAt: string;
}

export interface AdminSchoolFilters {
  search?: string;
  type?: AdminSchoolType | 'all';
  status?: AdminSchoolStatus | 'all';
  city?: string;
}

export interface AdminSubject {
  id: string;
  schoolId: string;
  code: string;
  name: string;
  courseCode: string;
  credits: number;
  gradeScale: AdminSubjectGradeScale;
  description: string;
  status: AdminSubjectStatus;
  updatedAt: string;
}

export interface AdminSubjectFilters {
  search?: string;
  status?: AdminSubjectStatus | 'all';
  gradeScale?: AdminSubjectGradeScale | 'all';
}

export interface AdminUpsertSubjectInput {
  id?: string;
  schoolId: string;
  code: string;
  name: string;
  courseCode: string;
  credits: number;
  gradeScale: AdminSubjectGradeScale;
  description: string;
  status: AdminSubjectStatus;
}

export interface AdminBulkImportSubjectInput {
  subject_code: string;
  subject_name: string;
  course_code: string;
  credits: number;
  grade_scale: string;
  status: string;
  description: string;
}

export interface AdminUpsertSchoolInput {
  id?: string;
  code: string;
  name: string;
  type: AdminSchoolType;
  city: string;
  status: AdminSchoolStatus;
}

export type AdminTrainingProgramStatus = 'active' | 'inactive';

export interface AdminTrainingProgram {
  id: string;
  schoolId: string;
  code: string;
  name: string;
  description: string;
  status: AdminTrainingProgramStatus;
  updatedAt: string;
}

export interface AdminTrainingProgramFilters {
  search?: string;
  status?: AdminTrainingProgramStatus | 'all';
}

export interface AdminUpsertTrainingProgramInput {
  id?: string;
  schoolId: string;
  code: string;
  name: string;
  description: string;
  status: AdminTrainingProgramStatus;
}

export interface AdminBulkImportTrainingProgramInput {
  program_code: string;
  program_name: string;
  description: string;
  status: string;
}
