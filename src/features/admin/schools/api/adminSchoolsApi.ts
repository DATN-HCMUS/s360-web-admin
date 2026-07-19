import apiClient from 'shared/api/client';
import type {
  AdminSchool,
  AdminSchoolFilters,
  AdminSubject,
  AdminSubjectFilters,
  AdminBulkImportSubjectInput,
  AdminBulkImportTrainingProgramInput,
  AdminUpsertSchoolInput,
  AdminUpsertSubjectInput,
  AdminTrainingProgram,
  AdminTrainingProgramFilters,
  AdminUpsertTrainingProgramInput
} from '../model/types';

interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

interface RawUniversity {
  id: string;
  name: string;
  code?: string | null;
  type?: string | null;
  status?: string | null;
  city?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

interface RawSubject {
  id: string;
  university_id: string;
  subject_code: string;
  subject_name: string;
  course_code?: string | null;
  credits: number;
  grade_scale?: string | null;
  status?: string | null;
  description?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

interface RawTrainingProgram {
  id: string;
  university_id: string;
  program_code: string;
  program_name: string;
  description?: string | null;
  status?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

const mapTrainingProgram = (prog: RawTrainingProgram): AdminTrainingProgram => ({
  id: prog.id,
  schoolId: prog.university_id,
  code: prog.program_code,
  name: prog.program_name,
  description: prog.description ?? '',
  status: prog.status === 'Inactive' || prog.status === 'inactive' ? 'inactive' : 'active',
  updatedAt: prog.updated_at ?? prog.created_at ?? new Date().toISOString()
});

const unwrap = <T>(payload: ApiResponse<T> | T): T => {
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return (payload as ApiResponse<T>).data;
  }
  return payload as T;
};

const toSchoolStatus = (status?: string | null): AdminSchool['status'] =>
  status === 'Inactive' || status === 'inactive' ? 'inactive' : 'active';

const toApiSchoolStatus = (status: AdminSchool['status']) => (status === 'inactive' ? 'Inactive' : 'Active');

const toSchoolType = (type?: string | null): AdminSchool['type'] => {
  const normalized = type?.trim().toLowerCase();
  return normalized === 'college' ? 'college' : 'university';
};

const toApiSchoolType = (type: AdminSchool['type']) => type;

const getSchoolTypeLabel = (type: AdminSchool['type']) => (type === 'college' ? 'Cao đẳng' : 'Đại học');

const toSubjectStatus = (status?: string | null): AdminSubject['status'] =>
  status === 'Inactive' || status === 'inactive' ? 'inactive' : 'active';

const toApiSubjectStatus = (status: AdminSubject['status']) => (status === 'inactive' ? 'Inactive' : 'Active');

const toGradeScale = (gradeScale?: string | null): AdminSubject['gradeScale'] => {
  if (gradeScale === '4' || gradeScale === '4.0') return '4.0';
  if (gradeScale === 'letter') return 'letter';
  return '10';
};

const mapSchool = (school: RawUniversity, subjectCount = 0): AdminSchool => ({
  id: school.id,
  code: school.code ?? '',
  name: school.name,
  shortName: school.code ?? school.name,
  type: toSchoolType(school.type),
  city: school.city ?? '',
  district: school.city ?? '',
  address: school.city ?? '',
  website: '',
  description: getSchoolTypeLabel(toSchoolType(school.type)),
  status: toSchoolStatus(school.status),
  subjectCount,
  updatedAt: school.updated_at ?? school.created_at ?? new Date().toISOString()
});

const mapSubject = (subject: RawSubject): AdminSubject => ({
  id: subject.id,
  schoolId: subject.university_id,
  code: subject.subject_code,
  name: subject.subject_name,
  courseCode: subject.course_code ?? subject.subject_code,
  credits: subject.credits,
  gradeScale: toGradeScale(subject.grade_scale),
  description: subject.description ?? '',
  status: toSubjectStatus(subject.status),
  updatedAt: subject.updated_at ?? subject.created_at ?? new Date().toISOString()
});

export const adminSchoolsApi = {
  listSchools: async (filters?: AdminSchoolFilters): Promise<AdminSchool[]> => {
    const { data } = await apiClient.get<ApiResponse<RawUniversity[]> | RawUniversity[]>('/admin/universities', {
      params: {
        search: filters?.search,
        status: filters?.status && filters.status !== 'all' ? toApiSchoolStatus(filters.status) : undefined,
        city: filters?.city && filters.city !== 'all' ? filters.city : undefined
      }
    });
    const schools = unwrap(data).map((school) => mapSchool(school));

    const schoolsWithCounts = await Promise.all(
      schools.map(async (school) => {
        try {
          const subjects = await adminSchoolsApi.listSubjects(school.id);
          return { ...school, subjectCount: subjects.length };
        } catch {
          return school;
        }
      })
    );

    if (!filters?.type || filters.type === 'all') return schoolsWithCounts;
    return schoolsWithCounts.filter((school) => school.type === filters.type);
  },

  getSchool: async (schoolId: string): Promise<AdminSchool | null> => {
    const schools = await adminSchoolsApi.listSchools();
    return schools.find((school) => school.id === schoolId) ?? null;
  },

  upsertSchool: async (input: AdminUpsertSchoolInput): Promise<AdminSchool> => {
    const payload = {
      name: input.name.trim(),
      code: input.code.trim(),
      type: toApiSchoolType(input.type),
      status: toApiSchoolStatus(input.status),
      city: input.city.trim()
    };

    const response = input.id
      ? await apiClient.put<ApiResponse<RawUniversity> | RawUniversity>(`/admin/universities/${input.id}`, payload)
      : await apiClient.post<ApiResponse<RawUniversity> | RawUniversity>('/admin/universities', payload);

    return mapSchool(unwrap(response.data));
  },

  deleteSchool: async (schoolId: string): Promise<void> => {
    await apiClient.delete(`/admin/universities/${schoolId}`);
  },

  listSubjects: async (schoolId: string, filters?: AdminSubjectFilters): Promise<AdminSubject[]> => {
    const { data } = await apiClient.get<ApiResponse<RawSubject[]> | RawSubject[]>(`/admin/universities/${schoolId}/subjects`);
    const search = filters?.search?.trim().toLowerCase();
    return unwrap(data)
      .map(mapSubject)
      .filter((subject) => {
        const statusMatched = !filters?.status || filters.status === 'all' || subject.status === filters.status;
        const gradeScaleMatched = !filters?.gradeScale || filters.gradeScale === 'all' || subject.gradeScale === filters.gradeScale;
        const searchMatched =
          !search || `${subject.code} ${subject.name} ${subject.courseCode} ${subject.description}`.toLowerCase().includes(search);

        return statusMatched && gradeScaleMatched && searchMatched;
      });
  },

  upsertSubject: async (input: AdminUpsertSubjectInput): Promise<AdminSubject> => {
    const payload = {
      subject_code: input.code.trim(),
      subject_name: input.name.trim(),
      course_code: input.courseCode.trim(),
      credits: input.credits,
      grade_scale: input.gradeScale === '4.0' ? '4' : input.gradeScale,
      description: input.description.trim(),
      status: toApiSubjectStatus(input.status)
    };

    const response = input.id
      ? await apiClient.put<ApiResponse<RawSubject> | RawSubject>(`/admin/subjects/${input.id}`, payload)
      : await apiClient.post<ApiResponse<RawSubject> | RawSubject>(`/admin/universities/${input.schoolId}/subjects`, payload);

    return mapSubject(unwrap(response.data));
  },

  deleteSubject: async (subjectId: string): Promise<void> => {
    await apiClient.delete(`/admin/subjects/${subjectId}`);
  },

  listTrainingPrograms: async (schoolId: string, filters?: AdminTrainingProgramFilters): Promise<AdminTrainingProgram[]> => {
    const { data } = await apiClient.get<ApiResponse<RawTrainingProgram[]> | RawTrainingProgram[]>(
      `/admin/universities/${schoolId}/training-programs`
    );
    const search = filters?.search?.trim().toLowerCase();
    return unwrap(data)
      .map(mapTrainingProgram)
      .filter((prog) => {
        const statusMatched = !filters?.status || filters.status === 'all' || prog.status === filters.status;
        const searchMatched = !search || `${prog.code} ${prog.name} ${prog.description}`.toLowerCase().includes(search);

        return statusMatched && searchMatched;
      });
  },

  upsertTrainingProgram: async (input: AdminUpsertTrainingProgramInput): Promise<AdminTrainingProgram> => {
    const payload = {
      program_code: input.code.trim(),
      program_name: input.name.trim(),
      description: input.description.trim(),
      status: input.status === 'inactive' ? 'Inactive' : 'Active'
    };

    const response = input.id
      ? await apiClient.put<ApiResponse<RawTrainingProgram> | RawTrainingProgram>(`/admin/training-programs/${input.id}`, payload)
      : await apiClient.post<ApiResponse<RawTrainingProgram> | RawTrainingProgram>(
          `/admin/universities/${input.schoolId}/training-programs`,
          payload
        );

    return mapTrainingProgram(unwrap(response.data));
  },

  deleteTrainingProgram: async (programId: string): Promise<void> => {
    await apiClient.delete(`/admin/training-programs/${programId}`);
  },

  bulkImportSubjects: async (schoolId: string, subjects: AdminBulkImportSubjectInput[]): Promise<void> => {
    await apiClient.post(`/admin/universities/${schoolId}/subjects/bulk`, { subjects });
  },

  bulkImportTrainingPrograms: async (schoolId: string, programs: AdminBulkImportTrainingProgramInput[]): Promise<void> => {
    await apiClient.post(`/admin/universities/${schoolId}/training-programs/bulk`, { programs });
  },

  downloadSubjectTemplate: async (): Promise<void> => {
    const response = await apiClient.get('/admin/subjects/template', { responseType: 'blob' });
    const blob = new Blob([response.data], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'subjects_template.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
  },

  downloadTrainingProgramTemplate: async (): Promise<void> => {
    const response = await apiClient.get('/admin/training-programs/template', { responseType: 'blob' });
    const blob = new Blob([response.data], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'training_programs_template.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
  }
};
