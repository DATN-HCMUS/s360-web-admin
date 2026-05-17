import apiClient from 'shared/api/client';
import { mockCompetitionApi } from './__mocks__';
import type {
  AdminCompetition,
  AdminTeam,
  CompetitionFilters,
  CreateCompetitionInput,
  UpdateCompetitionInput,
  TeamFilters,
  PagedResult
} from '../model/types';

const IS_DEV = import.meta.env.DEV;

export const adminCompetitionApi = {
  listCompetitions: async (filters?: CompetitionFilters): Promise<PagedResult<AdminCompetition>> => {
    if (IS_DEV) return mockCompetitionApi.listCompetitions(filters);
    const params: Record<string, string | number> = {};
    if (filters?.status && filters.status !== 'all') params.status = filters.status;
    if (filters?.search) params.search = filters.search;
    if (filters?.clubId) params.clubId = filters.clubId;
    if (filters?.page !== undefined) params.page = filters.page;
    if (filters?.pageSize !== undefined) params.pageSize = filters.pageSize;

    const { data } = await apiClient.get<PagedResult<AdminCompetition>>('/admin/competitions', { params });
    return data;
  },

  getCompetition: async (competitionId: string): Promise<AdminCompetition> => {
    if (IS_DEV) return mockCompetitionApi.getCompetition(competitionId);
    const { data } = await apiClient.get<AdminCompetition>(`/admin/competitions/${competitionId}`);
    return data;
  },

  createCompetition: async (input: CreateCompetitionInput): Promise<AdminCompetition> => {
    if (IS_DEV) return mockCompetitionApi.createCompetition(input);
    const { data } = await apiClient.post<AdminCompetition>('/admin/competitions', input);
    return data;
  },

  updateCompetition: async ({
    competitionId,
    input
  }: {
    competitionId: string;
    input: UpdateCompetitionInput;
  }): Promise<AdminCompetition> => {
    if (IS_DEV) return mockCompetitionApi.updateCompetition({ competitionId, input });
    const { data } = await apiClient.patch<AdminCompetition>(`/admin/competitions/${competitionId}`, input);
    return data;
  },

  deleteCompetition: async ({ competitionId }: { competitionId: string }): Promise<void> => {
    if (IS_DEV) return mockCompetitionApi.deleteCompetition({ competitionId });
    await apiClient.delete(`/admin/competitions/${competitionId}`);
  },

  listTeams: async (competitionId: string, filters?: TeamFilters): Promise<PagedResult<AdminTeam>> => {
    if (IS_DEV) return mockCompetitionApi.listTeams(competitionId, filters);
    const params: Record<string, string | number> = {};
    if (filters?.status && filters.status !== 'all') params.status = filters.status;
    if (filters?.search) params.search = filters.search;
    if (filters?.page !== undefined) params.page = filters.page;
    if (filters?.pageSize !== undefined) params.pageSize = filters.pageSize;

    const { data } = await apiClient.get<PagedResult<AdminTeam>>(`/admin/competitions/${competitionId}/teams`, { params });
    return data;
  },

  approveTeam: async ({ teamId }: { teamId: string }): Promise<AdminTeam> => {
    if (IS_DEV) return mockCompetitionApi.approveTeam({ teamId });
    const { data } = await apiClient.post<AdminTeam>(`/admin/competitions/teams/${teamId}/approve`);
    return data;
  },

  rejectTeam: async ({ teamId, reason }: { teamId: string; reason?: string }): Promise<AdminTeam> => {
    if (IS_DEV) return mockCompetitionApi.rejectTeam({ teamId, reason });
    const { data } = await apiClient.post<AdminTeam>(`/admin/competitions/teams/${teamId}/reject`, { reason });
    return data;
  }
};
