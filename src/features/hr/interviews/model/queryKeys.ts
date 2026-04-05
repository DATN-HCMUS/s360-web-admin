export const hrInterviewKeys = {
  all: ['hr-interviews'] as const,
  list: (params?: Record<string, unknown>) => [...hrInterviewKeys.all, 'list', params ?? {}] as const,
  stats: () => [...hrInterviewKeys.all, 'stats'] as const,
  detail: (id: string) => [...hrInterviewKeys.all, 'detail', id] as const,
};
