import apiClient from 'shared/api/client';
import type { ApiResponse } from 'shared/types/common';
import type {
  DataHealthIssue,
  DataHealthMetric,
  DataHealthStatus,
  DataHealthSummary,
  RawDataHealthSummary
} from '../model/types';

const unwrapSummary = (payload: ApiResponse<RawDataHealthSummary> | RawDataHealthSummary): RawDataHealthSummary => {
  if ('data' in payload && payload.data && typeof payload.data === 'object') {
    return payload.data;
  }

  return payload as RawDataHealthSummary;
};

const metricFromEntry = ([key, value]: [string, unknown]): DataHealthMetric => ({
  key,
  label: key.replace(/_/g, ' '),
  value: typeof value === 'number' || typeof value === 'string' ? value : null,
  status: 'unknown'
});

const normalizeMetrics = (summary: RawDataHealthSummary): DataHealthMetric[] => {
  if (Array.isArray(summary.metrics)) {
    return summary.metrics.map((metric, index) => {
      const raw = metric as Partial<DataHealthMetric>;
      return {
        key: String(raw.key ?? `metric-${index}`),
        label: String(raw.label ?? raw.key ?? `Metric ${index + 1}`),
        value: raw.value ?? null,
        expected: raw.expected ?? null,
        status: raw.status ?? 'unknown'
      };
    });
  }

  if (summary.counts && typeof summary.counts === 'object') {
    return Object.entries(summary.counts).map(metricFromEntry);
  }

  return [];
};

const normalizeIssues = (issues: unknown): DataHealthIssue[] => {
  if (!Array.isArray(issues)) {
    return [];
  }

  return issues.map((issue, index) => {
    const raw = issue as Partial<DataHealthIssue>;
    return {
      key: String(raw.key ?? `issue-${index}`),
      label: String(raw.label ?? raw.detail ?? `Issue ${index + 1}`),
      severity: raw.severity ?? 'warning',
      detail: raw.detail ?? null
    };
  });
};

const mapDataHealthSummary = (payload: ApiResponse<RawDataHealthSummary> | RawDataHealthSummary): DataHealthSummary => {
  const summary = unwrapSummary(payload);

  return {
    status: (summary.status ?? 'unknown') as DataHealthStatus,
    checkedAt: summary.checked_at ?? summary.checkedAt ?? null,
    metrics: normalizeMetrics(summary),
    issues: normalizeIssues(summary.issues)
  };
};

export const dataHealthApi = {
  getSummary: async (): Promise<DataHealthSummary> => {
    const { data } = await apiClient.get<ApiResponse<RawDataHealthSummary> | RawDataHealthSummary>('/admin/data-health/summary');
    return mapDataHealthSummary(data);
  }
};
