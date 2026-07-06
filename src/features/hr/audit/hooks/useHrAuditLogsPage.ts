import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import apiClient from 'shared/api/client';

export interface AuditLogItem {
  id: string;
  action: string;
  actor_account_id: string | null;
  actor_email: string | null;
  actor_role: string | null;
  resource_type: string | null;
  resource_id: string | null;
  resource_label: string | null;
  ip_address: string | null;
  created_at: string;
}

interface AuditLogResponse {
  data: AuditLogItem[];
  meta?: { total: number; page: number; limit: number; totalPages: number };
}

export function useHrAuditLogsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Number(searchParams.get('page') ?? '0');
  const rowsPerPage = Number(searchParams.get('limit') ?? '20');
  const filterAction = searchParams.get('action') ?? '';
  const filterResourceType = searchParams.get('resourceType') ?? '';
  const filterFrom = searchParams.get('from') ?? '';
  const filterTo = searchParams.get('to') ?? '';

  const setPage = (v: number) =>
    setSearchParams(
      (p) => {
        if (v > 0) p.set('page', String(v));
        else p.delete('page');
        return p;
      },
      { replace: true }
    );
  const setRowsPerPage = (v: number) =>
    setSearchParams(
      (p) => {
        if (v !== 20) p.set('limit', String(v));
        else p.delete('limit');
        return p;
      },
      { replace: true }
    );
  const handleRowsPerPageChange = (v: number) =>
    setSearchParams(
      (p) => {
        if (v !== 20) p.set('limit', String(v));
        else p.delete('limit');
        p.delete('page');
        return p;
      },
      { replace: true }
    );
  const setFilterAction = (v: string) =>
    setSearchParams(
      (p) => {
        if (v) p.set('action', v);
        else p.delete('action');
        p.delete('page');
        return p;
      },
      { replace: true }
    );
  const setFilterResourceType = (v: string) =>
    setSearchParams(
      (p) => {
        if (v) p.set('resourceType', v);
        else p.delete('resourceType');
        p.delete('page');
        return p;
      },
      { replace: true }
    );
  const setFilterFrom = (v: string) =>
    setSearchParams(
      (p) => {
        if (v) p.set('from', v);
        else p.delete('from');
        p.delete('page');
        return p;
      },
      { replace: true }
    );
  const setFilterTo = (v: string) =>
    setSearchParams(
      (p) => {
        if (v) p.set('to', v);
        else p.delete('to');
        p.delete('page');
        return p;
      },
      { replace: true }
    );
  const handleResetFilters = () => setSearchParams({}, { replace: true });

  const queryParams = useMemo(
    () => ({
      page: page + 1,
      limit: rowsPerPage,
      ...(filterAction ? { action: filterAction } : {}),
      ...(filterResourceType ? { resourceType: filterResourceType } : {}),
      ...(filterFrom ? { from: filterFrom } : {}),
      ...(filterTo ? { to: filterTo } : {})
    }),
    [page, rowsPerPage, filterAction, filterResourceType, filterFrom, filterTo]
  );

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ['hr-audit-logs', queryParams],
    queryFn: async () => {
      const res = await apiClient.get<AuditLogResponse>('/admin/audit-logs/hr', { params: queryParams });
      return res.data;
    }
  });

  const rows = useMemo(() => data?.data ?? [], [data]);
  const total = data?.meta?.total ?? 0;
  const hasActiveFilters = Boolean(filterAction || filterResourceType || filterFrom || filterTo);

  return {
    page,
    rowsPerPage,
    filterAction,
    filterResourceType,
    filterFrom,
    filterTo,
    setPage,
    setRowsPerPage,
    handleRowsPerPageChange,
    setFilterAction,
    setFilterResourceType,
    setFilterFrom,
    setFilterTo,
    handleResetFilters,
    hasActiveFilters,
    rows,
    total,
    isLoading,
    isFetching,
    refetch
  };
}
