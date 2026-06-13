import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminSchoolsApi } from '../api/adminSchoolsApi';
import { adminSchoolKeys } from '../model/queryKeys';
import type { AdminSchoolFilters, AdminSubjectFilters, AdminUpsertSchoolInput, AdminUpsertSubjectInput } from '../model/types';

export const useAdminSchools = (filters?: AdminSchoolFilters) => {
  return useQuery({
    queryKey: adminSchoolKeys.list(filters),
    queryFn: () => adminSchoolsApi.listSchools(filters)
  });
};

export const useAdminSchool = (schoolId: string) => {
  return useQuery({
    queryKey: adminSchoolKeys.detail(schoolId),
    queryFn: () => adminSchoolsApi.getSchool(schoolId),
    enabled: Boolean(schoolId)
  });
};

export const useUpsertAdminSchool = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: AdminUpsertSchoolInput) => adminSchoolsApi.upsertSchool(input),
    onSuccess: (_, input) => {
      queryClient.invalidateQueries({ queryKey: adminSchoolKeys.lists() });
      if (input.id) {
        queryClient.invalidateQueries({ queryKey: adminSchoolKeys.detail(input.id) });
      }
    }
  });
};

export const useDeleteAdminSchool = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (schoolId: string) => adminSchoolsApi.deleteSchool(schoolId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminSchoolKeys.lists() });
    }
  });
};

export const useAdminSchoolSubjects = (schoolId: string, filters?: AdminSubjectFilters) => {
  return useQuery({
    queryKey: adminSchoolKeys.subjects(schoolId, filters),
    queryFn: () => adminSchoolsApi.listSubjects(schoolId, filters),
    enabled: Boolean(schoolId)
  });
};

export const useUpsertAdminSubject = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: AdminUpsertSubjectInput) => adminSchoolsApi.upsertSubject(input),
    onSuccess: (_, input) => {
      queryClient.invalidateQueries({ queryKey: adminSchoolKeys.lists() });
      queryClient.invalidateQueries({ queryKey: adminSchoolKeys.subjectsRoot(input.schoolId) });
    }
  });
};

export const useDeleteAdminSubject = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ subjectId }: { subjectId: string; schoolId: string }) => adminSchoolsApi.deleteSubject(subjectId),
    onSuccess: (_, input) => {
      queryClient.invalidateQueries({ queryKey: adminSchoolKeys.lists() });
      queryClient.invalidateQueries({ queryKey: adminSchoolKeys.subjectsRoot(input.schoolId) });
    }
  });
};
