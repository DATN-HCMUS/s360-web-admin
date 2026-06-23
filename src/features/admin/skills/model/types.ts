export type SkillStatus = 'active' | 'archived' | 'merged' | string;

export type DataHealthStatus = 'healthy' | 'degraded' | 'unhealthy' | 'unknown' | string;

export interface Skill {
  id: string;
  name: string;
  category: string | null;
  aliases: string[];
  status: SkillStatus;
  description: string | null;
  updatedAt: string | null;
}

export interface RawSkill {
  id?: string;
  slug?: string;
  code?: string;
  name?: string;
  category?: string | null;
  aliases?: unknown;
  status?: SkillStatus;
  description?: string | null;
  updated_at?: string | null;
  updatedAt?: string | null;
}

export interface SkillFilters {
  search?: string;
  status?: SkillStatus;
}

export interface DataHealthMetric {
  key: string;
  label: string;
  value: number | string | null;
  expected?: number | string | null;
  status: DataHealthStatus;
}

export interface DataHealthIssue {
  key: string;
  label: string;
  severity: 'info' | 'warning' | 'critical' | string;
  detail?: string | null;
}

export interface DataHealthSummary {
  status: DataHealthStatus;
  checkedAt: string | null;
  metrics: DataHealthMetric[];
  issues: DataHealthIssue[];
}

export interface RawDataHealthSummary {
  status?: DataHealthStatus;
  checked_at?: string | null;
  checkedAt?: string | null;
  metrics?: unknown;
  counts?: Record<string, unknown>;
  issues?: unknown;
}
