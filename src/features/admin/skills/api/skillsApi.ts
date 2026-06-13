import apiClient from 'shared/api/client';
import type { ApiResponse } from 'shared/types/common';
import type { RawSkill, Skill, SkillFilters } from '../model/types';

const normalizeAliases = (aliases: unknown): string[] => {
  if (!Array.isArray(aliases)) {
    return [];
  }

  return aliases.map((alias) => String(alias ?? '').trim()).filter(Boolean);
};

const mapSkill = (skill: RawSkill): Skill => ({
  id: skill.id ?? skill.slug ?? skill.code ?? '',
  name: skill.name ?? skill.id ?? skill.slug ?? 'Unnamed skill',
  category: skill.category ?? null,
  aliases: normalizeAliases(skill.aliases),
  status: skill.status ?? 'active',
  description: skill.description ?? null,
  updatedAt: skill.updated_at ?? skill.updatedAt ?? null
});

const unwrapSkills = (payload: ApiResponse<RawSkill[]> | RawSkill[]): RawSkill[] => {
  if (Array.isArray(payload)) {
    return payload;
  }

  return Array.isArray(payload.data) ? payload.data : [];
};

export const skillsApi = {
  list: async (filters?: SkillFilters): Promise<Skill[]> => {
    const params = {
      search: filters?.search?.trim() || undefined,
      status: filters?.status || undefined
    };

    const { data } = await apiClient.get<ApiResponse<RawSkill[]> | RawSkill[]>('/admin/skills', { params });
    return unwrapSkills(data)
      .map(mapSkill)
      .filter((skill) => skill.id);
  }
};
