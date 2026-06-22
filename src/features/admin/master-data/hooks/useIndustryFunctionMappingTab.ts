import { useEffect, useMemo, useState } from 'react';
import { parseApiError } from 'shared/api/error';
import { notifyError, notifySuccess } from 'utils/notification';
import { useCreateIndustryFunctionMapping, useDeleteIndustryFunctionMapping, useIndustryFunctionMappings } from '../index';
import type { AdminIndustryFunctionMapping, AdminMasterDataItem } from '../index';

export type IFSortField = 'industry' | 'jobFunction' | 'createdAt';
export type SortOrder = 'asc' | 'desc';

const defaultForm = { industryId: '', functionId: '' };

interface Params {
  industryOptions: AdminMasterDataItem[];
  functionOptions: AdminMasterDataItem[];
}

export function useIndustryFunctionMappingTab({ industryOptions, functionOptions }: Params) {
  const [search, setSearch] = useState('');
  const [industryFilter, setIndustryFilter] = useState('');
  const [functionFilter, setFunctionFilter] = useState('');
  const [form, setForm] = useState(defaultForm);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminIndustryFunctionMapping | null>(null);
  const [sortBy, setSortBy] = useState<IFSortField>('industry');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const filters = useMemo(
    () => ({
      search: search.trim() || undefined,
      industryId: industryFilter || undefined,
      functionId: functionFilter || undefined
    }),
    [search, industryFilter, functionFilter]
  );

  const { data: items = [], isLoading, isError } = useIndustryFunctionMappings(filters);
  const createMutation = useCreateIndustryFunctionMapping();
  const deleteMutation = useDeleteIndustryFunctionMapping();

  const summary = useMemo(() => {
    const linkedIndustryIds = new Set(items.map((i) => i.industryId));
    const linkedFunctionIds = new Set(items.map((i) => i.functionId));
    return {
      totalMappings: items.length,
      linkedIndustries: linkedIndustryIds.size,
      linkedFunctions: linkedFunctionIds.size,
      industryCoverage: industryOptions.length > 0 ? Math.round((linkedIndustryIds.size / industryOptions.length) * 100) : 0,
      functionCoverage: functionOptions.length > 0 ? Math.round((linkedFunctionIds.size / functionOptions.length) * 100) : 0
    };
  }, [items, industryOptions, functionOptions]);

  const sortedItems = useMemo(() => {
    const getLabel = (item: AdminIndustryFunctionMapping, field: IFSortField) => {
      if (field === 'industry') return (item.industry?.name || item.industry?.code || item.industryId).toLowerCase();
      if (field === 'jobFunction') return (item.jobFunction?.name || item.jobFunction?.code || item.functionId).toLowerCase();
      return String(new Date(item.createdAt).getTime());
    };
    return [...items].sort((a, b) => {
      const cmp =
        sortBy === 'createdAt'
          ? new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          : getLabel(a, sortBy).localeCompare(getLabel(b, sortBy));
      return sortOrder === 'asc' ? cmp : -cmp;
    });
  }, [items, sortBy, sortOrder]);

  const pagedItems = useMemo(() => {
    const start = page * rowsPerPage;
    return sortedItems.slice(start, start + rowsPerPage);
  }, [sortedItems, page, rowsPerPage]);

  useEffect(() => {
    setPage(0);
  }, [search, industryFilter, functionFilter]);

  useEffect(() => {
    const maxPage = Math.max(0, Math.ceil(sortedItems.length / rowsPerPage) - 1);
    if (page > maxPage) setPage(maxPage);
  }, [page, rowsPerPage, sortedItems.length]);

  const handleSort = (field: IFSortField) => {
    if (sortBy === field) setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const clearFilters = () => {
    setSearch('');
    setIndustryFilter('');
    setFunctionFilter('');
  };

  const openAddDialog = () => {
    setForm(defaultForm);
    setAddDialogOpen(true);
  };

  const handleCreate = async () => {
    if (!form.industryId || !form.functionId) {
      notifyError('Ngành nghề và vị trí công việc là bắt buộc.');
      return;
    }
    try {
      await createMutation.mutateAsync(form);
      notifySuccess('Đã tạo liên kết ngành nghề - vị trí công việc.');
      setForm(defaultForm);
      setAddDialogOpen(false);
    } catch (error) {
      notifyError(parseApiError(error, 'Không thể tạo liên kết ngành nghề - vị trí công việc.').message);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      notifySuccess('Đã xóa liên kết ngành nghề - vị trí công việc.');
      setDeleteTarget(null);
    } catch (error) {
      notifyError(parseApiError(error, 'Không thể xóa liên kết ngành nghề - vị trí công việc.').message);
    }
  };

  return {
    items,
    isLoading,
    isError,
    search,
    setSearch,
    industryFilter,
    setIndustryFilter,
    functionFilter,
    setFunctionFilter,
    clearFilters,
    sortedItems,
    pagedItems,
    sortBy,
    sortOrder,
    handleSort,
    page,
    setPage,
    rowsPerPage,
    setRowsPerPage,
    summary,
    form,
    setForm,
    addDialogOpen,
    setAddDialogOpen,
    openAddDialog,
    handleCreate,
    createMutation,
    deleteTarget,
    setDeleteTarget,
    confirmDelete,
    deleteMutation
  };
}
