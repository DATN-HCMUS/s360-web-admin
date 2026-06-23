export const adminCareerKeys = {
  overview: (period?: string) => ['admin-career', 'overview', period] as const,
  trends: (metric: string, start?: string, end?: string, groupBy?: string) =>
    ['admin-career', 'trends', metric, start, end, groupBy] as const,
  top: (metric: string, limit?: number) => ['admin-career', 'top', metric, limit] as const,
  distribution: (by: string) => ['admin-career', 'distribution', by] as const
};
